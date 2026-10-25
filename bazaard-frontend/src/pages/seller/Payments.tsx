import { useEffect, useState } from "react";
import styles from "./Payments.module.css";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface Payment {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  status: string;
  date: string;
}

const API_URL = (import.meta.env.VITE_API_URL as string) || "http://localhost:5001/api";

function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [amount, setAmount] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // -----------------------------------
  // LOAD RAZORPAY SCRIPT
  // -----------------------------------

  useEffect(() => {
    if (window.Razorpay) {
      setRazorpayLoaded(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => {
      setRazorpayLoaded(true);
    };

    script.onerror = () => {
      console.error("Failed to load Razorpay");
      setRazorpayLoaded(false);
    };

    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  // -----------------------------------
  // FETCH PAYMENTS
  // -----------------------------------

  const fetchPayments = async () => {
    try {
      const response = await fetch(`${API_URL}/payments`, { credentials: "include" });

      if (!response.ok) {
        throw new Error("Failed to fetch payments");
      }

      const data = await response.json();

      if (data.success) {
        setPayments(data.payments || []);
      }
    } catch (error) {
      console.error("Unable to load payments:", error);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // -----------------------------------
  // HANDLE PAYMENT
  // -----------------------------------

  const handlePayment = async () => {
    if (!razorpayLoaded || !window.Razorpay) {
      alert("Razorpay is still loading. Please try again.");
      return;
    }

    const numericAmount = Number(amount);

    if (!amount || numericAmount <= 0) {
      alert("Enter a valid amount.");
      return;
    }

    if (!customerName.trim()) {
      alert("Enter customer name.");
      return;
    }

    if (!customerEmail.trim()) {
      alert("Enter customer email.");
      return;
    }

    try {
      setLoading(true);

      // -----------------------------------
      // CREATE ORDER ON BACKEND
      // -----------------------------------

      const response = await fetch(
        `${API_URL}/payments/create-order`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: numericAmount,
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create payment order");
      }

      const data = await response.json();

      if (!data.success || !data.order) {
        throw new Error(
          data.message || "Unable to create Razorpay order"
        );
      }

      const order = data.order;

      // -----------------------------------
      // RAZORPAY CHECKOUT
      // -----------------------------------

      const options = {
        key: data.keyId,

        amount: order.amount,

        currency: order.currency,

        name: "BAZAARD",

        description: "BAZAARD Payment",

        order_id: order.id,

        prefill: {
          name: customerName.trim(),
          email: customerEmail.trim(),
          contact: customerPhone.trim(),
        },

        theme: {
          color: "#6d5ef0",
        },

        handler: async (razorpayResponse: any) => {
          try {
            // -----------------------------------
            // VERIFY PAYMENT
            // -----------------------------------

            const verifyResponse = await fetch(
              `${API_URL}/payments/verify`,
              {
                method: "POST",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  razorpay_order_id:
                    razorpayResponse.razorpay_order_id,

                  razorpay_payment_id:
                    razorpayResponse.razorpay_payment_id,

                  razorpay_signature:
                    razorpayResponse.razorpay_signature,

                  amount: numericAmount,

                  customerName: customerName.trim(),

                  customerEmail: customerEmail.trim(),
                }),
              }
            );

            if (!verifyResponse.ok) {
              throw new Error(
                "Payment verification request failed"
              );
            }

            const verifyData =
              await verifyResponse.json();

            if (!verifyData.success) {
              throw new Error(
                verifyData.message ||
                  "Payment verification failed"
              );
            }

            alert("Payment successful!");

            // Close modal
            setShowModal(false);

            // Reset form
            setAmount("");
            setCustomerName("");
            setCustomerEmail("");
            setCustomerPhone("");

            // Refresh transactions
            await fetchPayments();
          } catch (error) {
            console.error(
              "Payment verification error:",
              error
            );

            alert(
              "Payment was completed, but verification failed. Please check your payment history."
            );
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on(
        "payment.failed",
        (response: any) => {
          console.error(
            "Payment failed:",
            response.error
          );

          alert(
            response.error?.description ||
              "Payment failed. Please try again."
          );

          setLoading(false);
        }
      );

      razorpay.open();
    } catch (error) {
      console.error("Payment error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to initiate payment."
      );

      setLoading(false);
    }
  };

  // -----------------------------------
  // STATISTICS
  // -----------------------------------

  const totalAmount = payments.reduce(
    (total, payment) =>
      total + Number(payment.amount || 0),
    0
  );

  const averagePayment =
    payments.length > 0
      ? Math.round(totalAmount / payments.length)
      : 0;

  // -----------------------------------
  // UI
  // -----------------------------------

  return (
    <div className={styles.page}>
      {/* HEADER */}

      <div className={styles.header}>
        <div>
          <h1>Payments</h1>

          <p>
            Manage your transactions and collect payments
            securely with Razorpay.
          </p>
        </div>

        <button
          className={styles.collectBtn}
          onClick={() => setShowModal(true)}
        >
          + Collect Payment
        </button>
      </div>

      {/* STATS */}

      <div className={styles.stats}>
        {/* TOTAL REVENUE */}

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.purple}`}>
            ₹
          </div>

          <div>
            <p>Total Revenue</p>

            <h2>
              ₹{totalAmount.toLocaleString("en-IN")}
            </h2>

            <span className={styles.green}>
              Payments received
            </span>
          </div>
        </div>

        {/* SUCCESSFUL PAYMENTS */}

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.blue}`}>
            ✓
          </div>

          <div>
            <p>Successful Payments</p>

            <h2>{payments.length}</h2>

            <span className={styles.green}>
              Payments received
            </span>
          </div>
        </div>

        {/* AVERAGE PAYMENT */}

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.orange}`}>
            ↗
          </div>

          <div>
            <p>Average Payment</p>

            <h2>
              ₹{averagePayment.toLocaleString("en-IN")}
            </h2>

            <span className={styles.gray}>
              Per transaction
            </span>
          </div>
        </div>

        {/* PAYMENT SUCCESS */}

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.green}`}>
            %
          </div>

          <div>
            <p>Payment Gateway</p>

            <h2>
              {razorpayLoaded ? "Ready" : "Loading"}
            </h2>

            <span className={styles.green}>
              Razorpay
            </span>
          </div>
        </div>
      </div>

      {/* TRANSACTIONS */}

      <div className={styles.transactions}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Recent Transactions</h2>

            <p>
              Payments processed through Razorpay.
            </p>
          </div>

          <select defaultValue="all">
            <option value="all">All Payments</option>
            <option value="paid">Successful</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Customer</th>
                <th>Order ID</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <strong>{payment.id}</strong>
                  </td>

                  <td>
                    <div className={styles.customer}>
                      <div className={styles.avatar}>
                        {payment.customerName
                          ?.charAt(0)
                          ?.toUpperCase() || "C"}
                      </div>

                      <div>
                        <strong>
                          {payment.customerName}
                        </strong>

                        <small>
                          {payment.customerEmail}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>{payment.orderId}</td>

                  <td>
                    <strong>
                      ₹
                      {Number(
                        payment.amount || 0
                      ).toLocaleString("en-IN")}
                    </strong>
                  </td>

                  <td>
                    {payment.date
                      ? new Date(
                          payment.date
                        ).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                  <td>
                    <span className={styles.success}>
                      {payment.status || "Paid"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {payments.length === 0 && (
            <div className={styles.empty}>
              No payments yet.
            </div>
          )}
        </div>
      </div>

      {/* RAZORPAY INFO */}

      <div className={styles.razorpayCard}>
        <div className={styles.rzpIcon}>₹</div>

        <div>
          <h2>Payments powered by Razorpay</h2>

          <p>
            Securely accept cards, UPI, net banking
            and other supported payment methods.
          </p>
        </div>

        <span className={styles.connected}>
          ●{" "}
          {razorpayLoaded
            ? "Connected"
            : "Loading..."}
        </span>
      </div>

      {/* PAYMENT MODAL */}

      {showModal && (
        <div
          className={styles.overlay}
          onClick={() => {
            if (!loading) {
              setShowModal(false);
            }
          }}
        >
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <h2>Collect Payment</h2>

                <p>
                  Create a Razorpay payment
                </p>
              </div>

              <button
                onClick={() => {
                  if (!loading) {
                    setShowModal(false);
                  }
                }}
                className={styles.close}
              >
                ×
              </button>
            </div>

            <div className={styles.form}>
              {/* AMOUNT */}

              <label>
                Amount

                <div className={styles.amountInput}>
                  <span>₹</span>

                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) =>
                      setAmount(e.target.value)
                    }
                  />
                </div>
              </label>

              {/* NAME */}

              <label>
                Customer Name

                <input
                  type="text"
                  placeholder="Rahul Sharma"
                  value={customerName}
                  onChange={(e) =>
                    setCustomerName(e.target.value)
                  }
                />
              </label>

              {/* EMAIL */}

              <label>
                Customer Email

                <input
                  type="email"
                  placeholder="customer@example.com"
                  value={customerEmail}
                  onChange={(e) =>
                    setCustomerEmail(e.target.value)
                  }
                />
              </label>

              {/* PHONE */}

              <label>
                Customer Phone

                <input
                  type="tel"
                  placeholder="9876543210"
                  value={customerPhone}
                  onChange={(e) =>
                    setCustomerPhone(e.target.value)
                  }
                />
              </label>

              {/* PAY BUTTON */}

              <button
                className={styles.payBtn}
                onClick={handlePayment}
                disabled={loading || !razorpayLoaded}
              >
                {loading
                  ? "Processing..."
                  : !razorpayLoaded
                  ? "Loading Razorpay..."
                  : `Pay ₹${amount || "0"}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;