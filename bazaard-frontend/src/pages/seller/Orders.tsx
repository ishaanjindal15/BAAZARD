import { useMemo, useState } from "react";
import styles from "./Orders.module.css";

interface Order {
  id: string;
  customer: string;
  email: string;
  product: string;
  quantity: number;
  amount: number;
  payment: "Paid" | "Pending" | "Failed";
  status:
    | "Pending"
    | "Processing"
    | "Shipped"
    | "Delivered"
    | "Cancelled";
  date: string;
}

const initialOrders: Order[] = [
  {
    id: "ORD-1001",
    customer: "Rahul Sharma",
    email: "rahul@gmail.com",
    product: "Premium Cotton T-Shirt",
    quantity: 2,
    amount: 1598,
    payment: "Paid",
    status: "Delivered",
    date: "10 Sep 2026",
  },
  {
    id: "ORD-1002",
    customer: "Ananya Singh",
    email: "ananya@gmail.com",
    product: "Classic Sneakers",
    quantity: 1,
    amount: 2499,
    payment: "Paid",
    status: "Shipped",
    date: "9 Sep 2026",
  },
  {
    id: "ORD-1003",
    customer: "Arjun Mehta",
    email: "arjun@gmail.com",
    product: "Wireless Headphones",
    quantity: 1,
    amount: 1999,
    payment: "Paid",
    status: "Processing",
    date: "9 Sep 2026",
  },
  {
    id: "ORD-1004",
    customer: "Simran Kaur",
    email: "simran@gmail.com",
    product: "Leather Backpack",
    quantity: 1,
    amount: 1499,
    payment: "Pending",
    status: "Pending",
    date: "8 Sep 2026",
  },
  {
    id: "ORD-1005",
    customer: "Karan Verma",
    email: "karan@gmail.com",
    product: "Running Shoes",
    quantity: 1,
    amount: 2999,
    payment: "Failed",
    status: "Cancelled",
    date: "8 Sep 2026",
  },
];

function Orders() {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const updateStatus = (
    orderId: string,
    status: Order["status"]
  ) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId
          ? { ...order, status }
          : order
      )
    );

    setSelectedOrder((currentOrder) =>
      currentOrder && currentOrder.id === orderId
        ? { ...currentOrder, status }
        : currentOrder
    );
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(searchText) ||
        order.customer.toLowerCase().includes(searchText) ||
        order.email.toLowerCase().includes(searchText) ||
        order.product.toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" || order.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, filter]);

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const processingOrders = orders.filter(
    (order) =>
      order.status === "Processing" ||
      order.status === "Shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "Cancelled"
  ).length;

  const totalRevenue = orders
    .filter((order) => order.payment === "Paid")
    .reduce((total, order) => total + order.amount, 0);

  return (
    <div className={styles.page}>
      {/* HEADER */}

      <div className={styles.header}>
        <div>
          <h1>Orders</h1>
          <p>
            Manage customer orders, payments and delivery status.
          </p>
        </div>

        <button className={styles.exportButton}>
          ↓ Export Orders
        </button>
      </div>

      {/* STATS */}

      <div className={styles.stats}>
        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.purple}`}>
            📦
          </div>

          <div>
            <p>Total Orders</p>
            <h2>{totalOrders}</h2>
            <span>All orders</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.orange}`}>
            ⏳
          </div>

          <div>
            <p>Pending</p>
            <h2>{pendingOrders}</h2>
            <span className={styles.warning}>
              Needs attention
            </span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.blue}`}>
            🚚
          </div>

          <div>
            <p>Processing</p>
            <h2>{processingOrders}</h2>
            <span>In delivery process</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.green}`}>
            ✓
          </div>

          <div>
            <p>Delivered</p>
            <h2>{deliveredOrders}</h2>
            <span className={styles.success}>
              Successfully delivered
            </span>
          </div>
        </div>
      </div>

      {/* EXTRA SUMMARY */}

      <div className={styles.summary}>
        <div>
          <span>Total Revenue</span>
          <strong>
            ₹{totalRevenue.toLocaleString("en-IN")}
          </strong>
        </div>

        <div>
          <span>Cancelled Orders</span>
          <strong>{cancelledOrders}</strong>
        </div>

        <div>
          <span>Paid Orders</span>
          <strong>
            {orders.filter(
              (order) => order.payment === "Paid"
            ).length}
          </strong>
        </div>
      </div>

      {/* ORDERS */}

      <div className={styles.ordersSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>All Orders</h2>
            <p>
              Track and manage your customer orders.
            </p>
          </div>

          <div className={styles.actions}>
            <input
              type="search"
              placeholder="Search orders..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Processing">
                Processing
              </option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">
                Delivered
              </option>
              <option value="Cancelled">
                Cancelled
              </option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.id}</strong>
                  </td>

                  <td>
                    <div className={styles.customer}>
                      <div className={styles.avatar}>
                        {order.customer
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>{order.customer}</strong>
                        <small>{order.email}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className={styles.product}>
                      <strong>{order.product}</strong>
                      <small>
                        Qty: {order.quantity}
                      </small>
                    </div>
                  </td>

                  <td>
                    <strong>
                      ₹{order.amount.toLocaleString("en-IN")}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`${styles.payment} ${
                        order.payment === "Paid"
                          ? styles.paid
                          : order.payment === "Pending"
                          ? styles.paymentPending
                          : styles.failed
                      }`}
                    >
                      {order.payment}
                    </span>
                  </td>

                  <td>{order.date}</td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        order.status === "Delivered"
                          ? styles.delivered
                          : order.status === "Processing"
                          ? styles.processing
                          : order.status === "Shipped"
                          ? styles.shipped
                          : order.status === "Pending"
                          ? styles.pending
                          : styles.cancelled
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className={styles.viewButton}
                      onClick={() =>
                        setSelectedOrder(order)
                      }
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className={styles.empty}>
              No orders found.
            </div>
          )}
        </div>
      </div>

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (
        <div
          className={styles.overlay}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className={styles.modal}
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className={styles.modalHeader}>
              <div>
                <h2>Order Details</h2>
                <p>{selectedOrder.id}</p>
              </div>

              <button
                className={styles.close}
                onClick={() =>
                  setSelectedOrder(null)
                }
              >
                ×
              </button>
            </div>

            <div className={styles.details}>
              <div className={styles.detailBlock}>
                <span>Customer</span>
                <strong>
                  {selectedOrder.customer}
                </strong>
                <small>
                  {selectedOrder.email}
                </small>
              </div>

              <div className={styles.detailBlock}>
                <span>Product</span>
                <strong>
                  {selectedOrder.product}
                </strong>
                <small>
                  Quantity: {selectedOrder.quantity}
                </small>
              </div>

              <div className={styles.detailBlock}>
                <span>Amount</span>
                <strong>
                  ₹
                  {selectedOrder.amount.toLocaleString(
                    "en-IN"
                  )}
                </strong>
              </div>

              <div className={styles.detailBlock}>
                <span>Payment</span>
                <strong>
                  {selectedOrder.payment}
                </strong>
              </div>

              <div className={styles.detailBlock}>
                <span>Order Date</span>
                <strong>
                  {selectedOrder.date}
                </strong>
              </div>
            </div>

            <div className={styles.statusSection}>
              <label>Update Order Status</label>

              <select
                value={selectedOrder.status}
                onChange={(event) =>
                  updateStatus(
                    selectedOrder.id,
                    event.target
                      .value as Order["status"]
                  )
                }
              >
                <option value="Pending">
                  Pending
                </option>

                <option value="Processing">
                  Processing
                </option>

                <option value="Shipped">
                  Shipped
                </option>

                <option value="Delivered">
                  Delivered
                </option>

                <option value="Cancelled">
                  Cancelled
                </option>
              </select>
            </div>

            <button
              className={styles.doneButton}
              onClick={() => setSelectedOrder(null)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;