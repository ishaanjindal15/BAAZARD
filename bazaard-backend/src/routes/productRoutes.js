
const express = require('express')
const multer = require('multer')
const fs = require('fs/promises')
const path = require('path')

const { generateProductListing } = require('../services/aiService')
const { authenticate } = require('../middleware/authMiddleware')

const {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController')

const router = express.Router()

const uploadDirectory = path.join(process.cwd(), 'uploads')

const upload = multer({
  dest: uploadDirectory,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error('Please upload a JPG, PNG, or WebP image.'),
      )
    }

    callback(null, true)
  },
})

// ==========================================
// 1. Generate AI product listing
// ==========================================

router.post(
  '/generate-listing',
  authenticate,
  upload.single('photo'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Please upload a product photo.',
        })
      }

      const { category, description = '' } = req.body

      if (!['electronics', 'clothing'].includes(category)) {
        return res.status(400).json({
          message: 'Please select Electronics or Clothing.',
        })
      }

      if (typeof description !== 'string') {
        return res.status(400).json({
          message: 'Seller notes must be text.',
        })
      }

      const imageBuffer = await fs.readFile(req.file.path)

      if (!imageBuffer.length) {
        return res.status(400).json({
          message: 'The uploaded image is empty. Please try again.',
        })
      }

      const listing = await generateProductListing({
        images: [
          {
            buffer: imageBuffer,
            mimeType: req.file.mimetype,
          },
        ],
        category,
        sellerDescription: description,
      })

      return res.status(200).json(listing)
    } catch (error) {
      console.error('Product listing generation failed:', error)

      return res.status(500).json({
        message:
          error instanceof Error
            ? error.message
            : 'Product listing generation failed.',
      })
    } finally {
      if (req.file?.path) {
        await fs.unlink(req.file.path).catch(() => {})
      }
    }
  },
)

// ==========================================
// 2. Create and save product
// ==========================================

router.post(
  '/',
  authenticate,
  upload.single('photo'),
  createProduct,
)

// ==========================================
// 3. Fetch products
// ==========================================

router.get('/', authenticate, getProducts)

// ==========================================
// 4. Update product
// ==========================================

router.put('/:id', authenticate, updateProduct)

// ==========================================
// 5. Delete product
// ==========================================

router.delete('/:id', authenticate, deleteProduct)

// ==========================================
// Handle upload and route errors
// ==========================================

router.use((error, _req, res, _next) => {
  console.error('Product route error:', error.message)

  return res.status(400).json({
    message: error.message || 'Could not process the product request.',
  })
})

module.exports = router
