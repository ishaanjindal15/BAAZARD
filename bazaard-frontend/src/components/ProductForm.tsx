
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { generateProductListing } from '../services/aiService'
import type { AiListingResponse, ProductCategory } from '../types/product'
import styles from './ProductForm.module.css'

interface ProductFormProps {
  onSave: (draft: {
    category: ProductCategory
    name: string
    brand: string
    model: string
    description: string
    price: number
    quantity: number
    attributes: Record<string, string>
    image: File
    imagePreview: string
  }) => void | Promise<void>
  onClose: () => void
}

const STARTER_ATTRIBUTES: Record<ProductCategory, string[]> = {
  electronics: [
    'color',
    'storage',
    'ram',
    'processor',
    'screen_size',
    'display_type',
    'operating_system',
    'connectivity',
    'battery_capacity',
  ],
  clothing: [
    'color',
    'size',
    'material',
    'fit',
    'pattern',
    'sleeve_type',
    'neck_type',
    'occasion',
  ],
}

function createStarterAttributes(category: ProductCategory) {
  return Object.fromEntries(
    STARTER_ATTRIBUTES[category].map((key) => [key, '']),
  )
}

function formatAttributeName(key: string) {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (character) =>
    character.toUpperCase(),
  )
}

function normalizeAttributeKey(key: string) {
  return key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

export default function ProductForm({
  onSave,
  onClose,
}: ProductFormProps) {
  const [category, setCategory] = useState<ProductCategory>('electronics')

  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [sellerNotes, setSellerNotes] = useState('')

  const [productName, setProductName] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [description, setDescription] = useState('')

  const [attributes, setAttributes] = useState<Record<string, string>>(
    () => createStarterAttributes('electronics'),
  )

  const [newAttributeName, setNewAttributeName] = useState('')
  const [newAttributeValue, setNewAttributeValue] = useState('')

  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  function handleCategoryChange(nextCategory: ProductCategory) {
    setCategory(nextCategory)
    setAttributes(createStarterAttributes(nextCategory))
    setProductName('')
    setBrand('')
    setModel('')
    setDescription('')
    setNewAttributeName('')
    setNewAttributeValue('')
    setError('')
    setSuccess('')
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP image.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10 MB.')
      event.target.value = ''
      return
    }

    setImage(file)
    setImagePreview(URL.createObjectURL(file))
    setError('')
    setSuccess('')
  }

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!image) {
      setError('Please upload a product photo before generating with AI.')
      return
    }

    try {
      setLoading(true)

      const result: AiListingResponse = await generateProductListing(
        image,
        category,
        sellerNotes,
      )

      setProductName(result.productName || '')
      setBrand(result.brand || '')
      setModel(result.model || '')
      setDescription(result.description || '')

      setAttributes((current) => ({
        ...current,
        ...(result.attributes || {}),
      }))

      setSuccess(
        'AI suggestions added. Review and edit the fields before saving.',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'AI generation failed. You can still complete the listing manually.',
      )
    } finally {
      setLoading(false)
    }
  }

  function handleAttributeChange(key: string, value: string) {
    setAttributes((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function handleAttributeRename(oldKey: string, newName: string) {
    const newKey = normalizeAttributeKey(newName)

    if (!newKey || newKey === oldKey) return

    setAttributes((current) => {
      if (newKey in current) return current

      const updated = { ...current }
      const oldValue = updated[oldKey]

      delete updated[oldKey]
      updated[newKey] = oldValue

      return updated
    })
  }

  function handleAddAttribute() {
    const key = normalizeAttributeKey(newAttributeName)

    if (!key) {
      setError('Enter an attribute name.')
      return
    }

    if (key in attributes) {
      setError('This attribute already exists.')
      return
    }

    setAttributes((current) => ({
      ...current,
      [key]: newAttributeValue.trim(),
    }))

    setNewAttributeName('')
    setNewAttributeValue('')
    setError('')
  }

  function handleRemoveAttribute(key: string) {
    setAttributes((current) => {
      const updated = { ...current }
      delete updated[key]
      return updated
    })
  }

  async function handleSave() {
    setError('')
    setSuccess('')

    if (!image) {
      setError('Please upload a product image.')
      return
    }

    if (!productName.trim()) {
      setError('Please enter a product name.')
      return
    }

    if (!description.trim()) {
      setError('Please enter a product description.')
      return
    }

    const parsedPrice = Number(price)
    const parsedQuantity = Number(quantity)

    if (!price.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid product price.')
      return
    }

    if (
      !quantity.trim() ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 0
    ) {
      setError('Please enter a valid product quantity.')
      return
    }

    const cleanedAttributes = Object.fromEntries(
      Object.entries(attributes)
        .map(([key, value]) => [key, value.trim()])
        .filter(([, value]) => value !== ''),
    )

    setSaving(true)

    try {
      await onSave({
        category,
        name: productName.trim(),
        brand: brand.trim(),
        model: model.trim(),
        description: description.trim(),
        price: parsedPrice,
        quantity: parsedQuantity,
        attributes: cleanedAttributes,
        image,
        imagePreview,
      })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save the product.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.overlay}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
      >
        <header className={styles.header}>
          <div>
            <h2 id="product-form-title">Create product listing</h2>
            <p>Build your listing manually or let AI help fill in the details.</p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close form"
          >
            ×
          </button>
        </header>

        <form className={styles.formBody} onSubmit={handleGenerate}>
          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber}>01</span>
              <div>
                <h3>Product category</h3>
                <p>Choose the category that describes your product.</p>
              </div>
            </div>

            <label className={styles.label}>
              Category
              <select
                value={category}
                onChange={(event) =>
                  handleCategoryChange(event.target.value as ProductCategory)
                }
                className={styles.input}
              >
                <option value="electronics">Electronics</option>
                <option value="clothing">Clothing</option>
              </select>
            </label>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber}>02</span>
              <div>
                <h3>Product image and AI assistance</h3>
                <p>Upload a photo and provide any additional details.</p>
              </div>
            </div>

            <label className={styles.label}>
              Product photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className={styles.input}
              />
            </label>

            {imagePreview && (
              <div className={styles.imagePreview}>
                <img src={imagePreview} alt="Product preview" />
                <div className={styles.imageDetails}>
                  <strong>{image?.name}</strong>
                  <span>
                    {image
                      ? `${(image.size / 1024 / 1024).toFixed(2)} MB`
                      : ''}
                  </span>
                </div>
              </div>
            )}

            <label className={styles.label}>
              Seller notes
              <textarea
                value={sellerNotes}
                onChange={(event) => setSellerNotes(event.target.value)}
                placeholder="Mention the brand, model, material, size, condition, or other known details..."
                rows={3}
                className={styles.textarea}
              />
            </label>

            <button
              type="submit"
              className={styles.generateButton}
              disabled={loading || !image}
            >
              {loading ? 'Generating suggestions...' : 'Generate with AI'}
            </button>

            <p className={styles.helperText}>
              AI suggestions fill the fields below. You can edit every suggestion.
            </p>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber}>03</span>
              <div>
                <h3>Product identity</h3>
                <p>Enter or review the main product information.</p>
              </div>
            </div>

            <label className={styles.label}>
              Product name <span className={styles.required}>*</span>
              <input
                value={productName}
                onChange={(event) => setProductName(event.target.value)}
                placeholder="Enter product name"
                maxLength={255}
                className={styles.input}
              />
            </label>

            <div className={styles.fieldGrid}>
              <label className={styles.label}>
                Brand
                <input
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                  placeholder="Enter brand"
                  className={styles.input}
                />
              </label>

              <label className={styles.label}>
                Model
                <input
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                  placeholder="Enter model"
                  className={styles.input}
                />
              </label>
            </div>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber}>04</span>
              <div>
                <h3>Product description</h3>
                <p>Describe the product for potential customers.</p>
              </div>
            </div>

            <label className={styles.label}>
              Description <span className={styles.required}>*</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Write a detailed product description or generate one with AI..."
                rows={5}
                maxLength={3000}
                className={styles.textarea}
              />
              <span className={styles.characterCount}>
                {description.length}/3000 characters
              </span>
            </label>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber}>05</span>
              <div>
                <h3>Product specifications</h3>
                <p>Add relevant specifications. Empty fields won't be saved.</p>
              </div>
            </div>

            <div className={styles.attributeGrid}>
              {Object.entries(attributes).map(([key, value]) => (
                <div className={styles.attributeCard} key={key}>
                  <label className={styles.label}>
                    Attribute name
                    <input
                      key={`${key}-name`}
                      defaultValue={formatAttributeName(key)}
                      onBlur={(event) =>
                        handleAttributeRename(key, event.target.value)
                      }
                      className={styles.input}
                    />
                  </label>

                  <label className={styles.label}>
                    Value
                    <input
                      value={value}
                      onChange={(event) =>
                        handleAttributeChange(key, event.target.value)
                      }
                      placeholder={`Enter ${formatAttributeName(key).toLowerCase()}`}
                      className={styles.input}
                    />
                  </label>

                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => handleRemoveAttribute(key)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.addAttributePanel}>
              <h4>Add custom specification</h4>

              <div className={styles.fieldGrid}>
                <label className={styles.label}>
                  Attribute name
                  <input
                    value={newAttributeName}
                    onChange={(event) => setNewAttributeName(event.target.value)}
                    placeholder="e.g. warranty"
                    className={styles.input}
                  />
                </label>

                <label className={styles.label}>
                  Value
                  <input
                    value={newAttributeValue}
                    onChange={(event) => setNewAttributeValue(event.target.value)}
                    placeholder="e.g. 1 year"
                    className={styles.input}
                  />
                </label>
              </div>

              <button
                type="button"
                className={styles.secondaryButton}
                onClick={handleAddAttribute}
              >
                + Add specification
              </button>
            </div>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber}>06</span>
              <div>
                <h3>Pricing and inventory</h3>
                <p>Set the selling price and available stock.</p>
              </div>
            </div>

            <div className={styles.fieldGrid}>
              <label className={styles.label}>
                Selling price (₹) <span className={styles.required}>*</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="e.g. 24999"
                  className={styles.input}
                />
              </label>

              <label className={styles.label}>
                Available quantity <span className={styles.required}>*</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  placeholder="e.g. 25"
                  className={styles.input}
                />
              </label>
            </div>
          </section>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className={styles.success} role="status">
              {success}
            </p>
          )}

          <div className={styles.formFooter}>
            <p>
              Fields marked <span className={styles.required}>*</span> are required.
            </p>

            <button
              type="button"
              className={styles.saveButton}
              onClick={() => void handleSave()}
              disabled={saving || loading}
            >
              {saving ? 'Saving product...' : 'Save product'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
