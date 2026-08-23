import { useState } from 'react'
import styles from './ProductForm.module.css'

function ProductForm({ onSave, onClose }) {
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiError, setAiError] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [description, setDescription] = useState('')
  const [dimensions,setDimension] = useState('')

  function handleImageUpload(e) {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  async function handleGenerateWithAI() {
    setIsGenerating(true)
    setAiError('')

    try {
      const formData = new FormData()
      formData.append('photo', imageFile)

      const response = await fetch('http://localhost:5001/api/products/generate-listing', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('AI request failed')
      }

      const listing = await response.json()

      setName(listing.name)
      setCategory(listing.category)
      setDescription(listing.description)
      setDimension(listing.dimensions)
    } catch (error) {
      console.error(error)
      setAiError('Could not generate listing. Try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({
      name,
      category,
      price: `₹${price}`,
      stock: Number(stock),
      description,
    })
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Add New Product</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.imageUploadSection}>
            <label htmlFor="productImage" className={styles.imageUploadLabel}>
              {imagePreview ? (
                <img src={imagePreview} alt="Product preview" className={styles.imagePreview} />
              ) : (
                <div className={styles.imagePlaceholder}>
                  <span>📷</span>
                  <p>Click to upload product photo</p>
                </div>
              )}
            </label>
            <input
              id="productImage"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className={styles.hiddenInput}
            />
          </div>

          <button
            type="button"
            className={styles.aiBtn}
            onClick={handleGenerateWithAI}
            disabled={!imageFile || isGenerating}
          >
            {isGenerating ? '✨ Analyzing photo...' : '✨ Generate with AI'}
          </button>

          {aiError && <p className={styles.errorText}>{aiError}</p>}

          <div className={styles.field}>
            <label>Product Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Wireless Earbuds"
              required
            />
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Electronics"
                required
              />
            </div>
            <div className={styles.field}>
              <label>Price (₹)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
                required
              />
            </div>
            <div className={styles.field}>
              <label>Stock</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product..."
              rows={4}
            />
          </div>

          <div className={styles.field}>
            <label>Dimensions</label>
            <textarea
              value={dimensions}
              onChange={(e) => setDimension(e.target.value)}
              placeholder="Describe your product..."
              rows={2}
            />
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn}>
              Save Product
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm