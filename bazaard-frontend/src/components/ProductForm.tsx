import { useState, type ChangeEvent, type FormEvent } from 'react'
import { generateProductListing } from '../services/aiService'
import type { Product } from '../types/product'
import styles from './ProductForm.module.css'

type ProductFormProps = {
  onSave: (product: Partial<Product>) => void | Promise<void>
  onClose: () => void
}

function ProductForm({ onSave, onClose }: ProductFormProps) {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiError, setAiError] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [description, setDescription] = useState('')
  const [dimensions, setDimensions] = useState('')

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  async function handleGenerateWithAI() {
    if (!imageFile) {
      return
    }

    try {
      setIsGenerating(true)
      setAiError('')
      const listing = await generateProductListing(imageFile)
      setName(listing.name || '')
      setCategory(listing.category || '')
      setDescription(listing.description || '')
      setDimensions(listing.dimensions || '')
    } catch (error) {
      console.error(error)
      setAiError('Could not generate listing. Try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void onSave({
      name,
      category,
      price: Number(price),
      stock: Number(stock),
      description,
      images: imagePreview ? [imagePreview] : [],
      dimensions,
    })
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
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
            <input id="productImage" type="file" accept="image/*" onChange={handleImageUpload} className={styles.hiddenInput} />
          </div>

          <button type="button" className={styles.aiBtn} onClick={() => void handleGenerateWithAI()} disabled={!imageFile || isGenerating}>
            {isGenerating ? '✨ Analyzing photo...' : '✨ Generate with AI'}
          </button>

          {aiError && <p className={styles.errorText}>{aiError}</p>}

          <div className={styles.field}>
            <label>Product Name</label>
            <input type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Wireless Earbuds" required />
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Category</label>
              <input type="text" value={category} onChange={(event) => setCategory(event.target.value)} placeholder="e.g. Electronics" required />
            </div>
            <div className={styles.field}>
              <label>Price (₹)</label>
              <input type="number" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0" required />
            </div>
            <div className={styles.field}>
              <label>Stock</label>
              <input type="number" value={stock} onChange={(event) => setStock(event.target.value)} placeholder="0" required />
            </div>
          </div>

          <div className={styles.field}>
            <label>Description</label>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe your product..." rows={4} />
          </div>

          <div className={styles.field}>
            <label>Dimensions</label>
            <textarea value={dimensions} onChange={(event) => setDimensions(event.target.value)} placeholder="Describe your product..." rows={2} />
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.saveBtn}>Save Product</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm