
const fs = require('fs/promises')
const Product = require('../models/Product')
const cloudinaryService = require('../services/cloudinaryService')

// Create and save a product
async function createProduct(req, res) {
  let imageUrl

  try {
    const {
      category,
      name,
      description,
      price,
      quantity,
      attributes,
    } = req.body

    if (!req.file) {
      return res.status(400).json({ message: 'Product image is required.' })
    }

    const sellerId = req.seller.sellerId

    if (!['electronics', 'clothing'].includes(category)) {
      return res.status(400).json({ message: 'Invalid product category.' })
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Product name is required.' })
    }

    const parsedPrice = Number(price)
    const parsedQuantity = Number(quantity)

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: 'Enter a valid product price.' })
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      return res.status(400).json({ message: 'Enter a valid product quantity.' })
    }

    let parsedAttributes = attributes

    if (typeof parsedAttributes === 'string') {
      parsedAttributes = JSON.parse(parsedAttributes)
    }

    if (
      !parsedAttributes ||
      typeof parsedAttributes !== 'object' ||
      Array.isArray(parsedAttributes)
    ) {
      return res.status(400).json({ message: 'Product attributes must be an object.' })
    }

    imageUrl = await cloudinaryService.uploadImage(req.file.path)

    const product = await Product.create({
      seller_id: sellerId,
      category,
      name: name.trim(),
      description: description || '',
      price: parsedPrice,
      quantity: parsedQuantity,
      image: imageUrl,
      attributes: parsedAttributes,
    })

    return res.status(201).json({
      message: 'Product created successfully.',
      product,
    })
  } catch (error) {
    console.error('========== CREATE PRODUCT ERROR ==========')
    console.error(error)
    console.error('Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error || {}), 2))
    console.error('===========================================')

    return res.status(500).json({
        message: error?.message || String(error) || 'Failed to save product.',
    })
}finally {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {})
    }
  }
}

// Get products
async function getProducts(req, res) {
  try {
    const products = await Product.findAll(req.seller.sellerId)

    return res.status(200).json({ products })
  } catch (error) {
    console.error('Fetch products error:', error.message)

    return res.status(500).json({
      message: 'Failed to fetch products.',
    })
  }
}

// Update product details
async function updateProduct(req, res) {
  try {
    const productId = Number(req.params.id)

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: 'Invalid product ID.' })
    }

    const product = await Product.findById(productId)

    if (!product || product.seller_id !== req.seller.sellerId) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    const updates = { ...req.body }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price)

      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({ message: 'Invalid product price.' })
      }
    }

    if (updates.quantity !== undefined) {
      updates.quantity = Number(updates.quantity)

      if (!Number.isInteger(updates.quantity) || updates.quantity < 0) {
        return res.status(400).json({ message: 'Invalid product quantity.' })
      }
    }

    if (updates.attributes !== undefined && typeof updates.attributes === 'string') {
      updates.attributes = JSON.parse(updates.attributes)
    }

    const updatedProduct = await Product.update(productId, updates)

    return res.status(200).json({
      message: 'Product updated successfully.',
      product: updatedProduct,
    })
  } catch (error) {
    console.error('Update product error:', error.message)

    return res.status(500).json({
      message: 'Failed to update product.',
    })
  }
}

// Delete product
async function deleteProduct(req, res) {
  try {
    const productId = Number(req.params.id)

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: 'Invalid product ID.' })
    }

    const product = await Product.findById(productId)
    if (!product || product.seller_id !== req.seller.sellerId) {
      return res.status(404).json({ message: 'Product not found.' })
    }
    const deleted = await Product.delete(productId)

    if (!deleted) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    return res.status(200).json({
      message: 'Product deleted successfully.',
    })
  } catch (error) {
    console.error('Delete product error:', error.message)

    return res.status(500).json({
      message: 'Failed to delete product.',
    })
  }
}

module.exports = {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
}
