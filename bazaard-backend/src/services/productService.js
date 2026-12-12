const express = require('express')
const multer = require('multer')
const fs = require('fs/promises')
const path = require('path')

const { generateProductListing } = require('../services/aiService')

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
        new Error('Upload a JPG, PNG, or WebP product photo.'),
      )
    }

    callback(null, true)
  },
})

router.post(
  '/generate-listing',
  upload.single('photo'),
  async (req, res) => {
    let imageBuffer

    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Upload a product photo first.',
        })
      }

      const imageBuffer = await fs.readFile(req.file.path)

const listing = await generateProductListing({
  images: [
    {
      buffer: imageBuffer,
      mimetype: req.file.mimetype,
    },
  ],
  sellerDescription: req.body.description || '',
})

      return res.status(200).json(listing)
    } catch (error) {
      console.error('Generate listing error:', error)

      return res.status(500).json({
        message:
          error instanceof Error
            ? error.message
            : 'Could not generate the product listing.',
      })
    } finally {
      if (req.file?.path) {
        await fs.unlink(req.file.path).catch(() => {})
      }
    }
  },
)

module.exports = router