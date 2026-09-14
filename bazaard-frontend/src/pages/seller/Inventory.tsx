import { useMemo, useState } from "react";
import styles from "./Inventory.module.css";

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price: number;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Premium Cotton T-Shirt",
    sku: "TSH-001",
    category: "Clothing",
    stock: 45,
    price: 799,
    status: "In Stock",
  },
  {
    id: 2,
    name: "Classic Sneakers",
    sku: "SNK-002",
    category: "Footwear",
    stock: 8,
    price: 2499,
    status: "Low Stock",
  },
  {
    id: 3,
    name: "Leather Backpack",
    sku: "BAG-003",
    category: "Accessories",
    stock: 0,
    price: 1499,
    status: "Out of Stock",
  },
  {
    id: 4,
    name: "Wireless Headphones",
    sku: "AUD-004",
    category: "Electronics",
    stock: 24,
    price: 1999,
    status: "In Stock",
  },
];

function getStatus(stock: number): Product["status"] {
  if (stock === 0) return "Out of Stock";
  if (stock <= 10) return "Low Stock";
  return "In Stock";
}

function Inventory() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const updateStock = (id: number, change: number) => {
    setProducts((currentProducts) =>
      currentProducts.map((product) => {
        if (product.id !== id) return product;

        const newStock = Math.max(0, product.stock + change);

        return {
          ...product,
          stock: newStock,
          status: getStatus(newStock),
        };
      })
    );
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.sku.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || product.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const totalProducts = products.length;

  const inStock = products.filter(
    (product) => product.status === "In Stock"
  ).length;

  const lowStock = products.filter(
    (product) => product.status === "Low Stock"
  ).length;

  const outOfStock = products.filter(
    (product) => product.status === "Out of Stock"
  ).length;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Inventory</h1>
          <p>Manage your product stock and inventory levels.</p>
        </div>

        <button className={styles.addButton}>
          + Add Product
        </button>
      </div>

      <div className={styles.stats}>
        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.purple}`}>📦</div>
          <div>
            <p>Total Products</p>
            <h2>{totalProducts}</h2>
            <span>All products</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.green}`}>✓</div>
          <div>
            <p>In Stock</p>
            <h2>{inStock}</h2>
            <span className={styles.success}>Available products</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.orange}`}>!</div>
          <div>
            <p>Low Stock</p>
            <h2>{lowStock}</h2>
            <span className={styles.warning}>Needs attention</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.red}`}>×</div>
          <div>
            <p>Out of Stock</p>
            <h2>{outOfStock}</h2>
            <span className={styles.danger}>Restock required</span>
          </div>
        </div>
      </div>

      <div className={styles.inventorySection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Product Inventory</h2>
            <p>View and update stock quantities.</p>
          </div>

          <div className={styles.actions}>
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Update Stock</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                  </td>

                  <td>{product.sku}</td>

                  <td>{product.category}</td>

                  <td>
                    ₹{product.price.toLocaleString("en-IN")}
                  </td>

                  <td>
                    <strong>{product.stock}</strong>
                  </td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        product.status === "In Stock"
                          ? styles.inStock
                          : product.status === "Low Stock"
                          ? styles.lowStock
                          : styles.outOfStock
                      }`}
                    >
                      {product.status}
                    </span>
                  </td>

                  <td>
                    <div className={styles.stockActions}>
                      <button
                        onClick={() => updateStock(product.id, -1)}
                        disabled={product.stock === 0}
                      >
                        −
                      </button>

                      <button
                        onClick={() => updateStock(product.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className={styles.empty}>
              No products found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Inventory;