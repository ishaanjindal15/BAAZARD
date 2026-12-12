import { useEffect, useState } from 'react'
import { fetchProducts } from '../../services/productService'
import { comparePrices, type MarketingComparison } from '../../services/marketingService'
import type { ProductRow } from '../../types/product'
import styles from './Marketing.module.css'

function Marketing() {
  const [products, setProducts] = useState<ProductRow[]>([])
  const [productId, setProductId] = useState('')
  const [search, setSearch] = useState('')
  const [comparison, setComparison] = useState<MarketingComparison | null>(null)
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProducts()
      .then((result) => setProducts(result))
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Unable to load products'))
      .finally(() => setLoadingProducts(false))
  }, [])

  async function handleCompare() {
    const query = search.trim()
    if (!query && !productId) {
      setError('Choose a product or enter a search term.')
      return
    }

    setLoading(true)
    setError('')
    setComparison(null)
    try {
      const result = await comparePrices(query ? { query } : { productId })
      setComparison(result)
    } catch (compareError) {
      setError(compareError instanceof Error ? compareError.message : 'Unable to compare prices')
    } finally {
      setLoading(false)
    }
  }

  const average = comparison?.summary.average
  const ownPrice = comparison?.yourProduct?.price
  const priceLabel = average === null || average === undefined || ownPrice === undefined
    ? ''
    : ownPrice < average * 0.95
      ? 'Below the competitor average'
      : ownPrice > average * 1.05
        ? 'Above the competitor average'
        : 'Near the competitor average'

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Marketing</h1>
          <p>Compare your prices with Indian online retailers.</p>
        </div>
      </div>

      <section className={styles.searchCard}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Find competitor prices</h2>
            <p>Select one of your products or enter a search term.</p>
          </div>
        </div>
        <div className={styles.form}>
          <label>
            Your product
            <select value={productId} onChange={(event) => setProductId(event.target.value)} disabled={loadingProducts}>
              <option value="">Choose a product</option>
              {products.map((product) => (
                <option key={product.product_id} value={product.product_id}>
                  {product.name} — ₹{Number(product.price).toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </label>
          <label>
            Custom search term (optional)
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. wireless earbuds" />
          </label>
          <button className={styles.compareButton} onClick={() => void handleCompare()} disabled={loading || loadingProducts}>
            {loading ? 'Comparing...' : 'Compare prices'}
          </button>
        </div>
        {loadingProducts && <p>Loading your products...</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}
      </section>

      {comparison && (
        <>
          <section className={styles.summary}>
            {comparison.yourProduct && (
              <div className={styles.card}>
                <p>Your price · {comparison.yourProduct.name}</p>
                <h2>₹{comparison.yourProduct.price.toLocaleString('en-IN')}</h2>
                {priceLabel && <span className={styles.priceLabel}>{priceLabel}</span>}
              </div>
            )}
            <div className={styles.card}>
              <p>Lowest competitor price</p>
              <h2>{formatPrice(comparison.summary.lowest)}</h2>
            </div>
            <div className={styles.card}>
              <p>Highest competitor price</p>
              <h2>{formatPrice(comparison.summary.highest)}</h2>
            </div>
            <div className={styles.card}>
              <p>Average competitor price</p>
              <h2>{formatPrice(comparison.summary.average)}</h2>
              <span>{comparison.summary.count} listings with prices</span>
            </div>
          </section>

          <section className={styles.listings}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Competitor listings</h2>
                <p>India-localized Google Shopping listings, with prices in INR.</p>
              </div>
            </div>
            <div className={styles.tableWrapper}>
              <table>
                <thead><tr><th>Website</th><th>Product</th><th>Price</th><th>Link</th></tr></thead>
                <tbody>
                  {comparison.competitors.map((listing, index) => (
                    <tr key={`${listing.url}-${index}`}>
                      <td>{listing.website || 'Unknown website'}</td>
                      <td>{listing.title || 'Untitled listing'}</td>
                      <td>{listing.price === null ? 'Price unavailable' : formatPrice(listing.price)}</td>
                      <td>{listing.url ? <a href={listing.url} target="_blank" rel="noreferrer">View listing</a> : 'Unavailable'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {comparison.competitors.length === 0 && <div className={styles.empty}>No Indian shopping listings found. Try a broader product name.</div>}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function formatPrice(price: number | null) {
  if (price === null) return '—'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(price)
}

export default Marketing
