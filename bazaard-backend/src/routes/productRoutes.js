const express = require('express')
const multer = require('multer')
const { uploadImage } = require('../services/cloudinaryService')
const { generateProductListing } = require('../services/aiService')

const router = express.Router()
const upload = multer({ dest: 'uploads/' })

router.post('/generate-listing', upload.single('photo'), async (req, res) => {
  try {
    const imageUrl = await uploadImage(req.file.path)
    const listing = await generateProductListing(imageUrl)

    res.json(listing)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Something went wrong generating the listing' })
  }
})

module.exports = router