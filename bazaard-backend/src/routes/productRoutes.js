const fs = require('fs')
const express = require('express')
const multer = require('multer')
const { protect } = require('../middleware/authMiddleware')
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStock,
  getLowStockProducts,
  generateListing,
} = require('../controllers/productController')

const router = express.Router()
const uploadDir = 'uploads'
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir)
}
const upload = multer({ dest: `${uploadDir}/` })

router.post('/generate-listing', protect, upload.single('photo'), generateListing)
router.get('/low-stock', protect, getLowStockProducts)
router.get('/', protect, getProducts)
router.get('/:id', protect, getProductById)
router.post('/', protect, createProduct)
router.put('/:id', protect, updateProduct)
router.patch('/:id/stock', protect, updateProductStock)
router.delete('/:id', protect, deleteProduct)

module.exports = router