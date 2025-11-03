import React, { useState } from "react";
import "../css/buyerportal.css";;

function BuyerPortal() {
  const [page, setPage] = useState("order");
  const [successMessage, setSuccessMessage] = useState("");

  const demoOrders = [
    { id: "ORD123", crop: "Wheat", quantity: "5 tons", status: "Shipped" },
    { id: "ORD124", crop: "Rice", quantity: "2 tons", status: "Pending" }
  ];

  const paymentDemo = {
    amount: "₹50,000",
    mode: "UPI",
    status: "Completed",
    txn: "TXN99881"
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setSuccessMessage("Order placed successfully!");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  return (
    <div className="buyer-portal-container">
      <h2 className="portal-title">🛒 Buyer Portal</h2>

      {/* Navigation */}
      <div className="navigation-buttons">
        <button 
          className={`nav-button ${page === "order" ? "active" : ""}`}
          onClick={() => setPage("order")}
        >
          📝 Place Order
        </button>
        <button 
          className={`nav-button ${page === "tracking" ? "active" : ""}`}
          onClick={() => setPage("tracking")}
        >
          📦 Order Tracking
        </button>
        <button 
          className={`nav-button ${page === "payment" ? "active" : ""}`}
          onClick={() => setPage("payment")}
        >
          💳 Payment
        </button>
      </div>

      {/* Content Areas */}
      {page === "order" && (
        <section className="content-section">
          <h3 className="section-title">Place New Order</h3>
          <form className="order-form" onSubmit={handleOrderSubmit}>
            <input 
              className="form-input"
              placeholder="Crop Name (e.g., Wheat, Rice)" 
              required 
            />
            <input 
              className="form-input"
              placeholder="Quantity (e.g., 5 tons)" 
              required 
            />
            <input 
              className="form-input"
              placeholder="Delivery Address" 
              required 
            />
            <button type="submit" className="submit-button">
              ✓ Submit Order
            </button>
          </form>

          {successMessage && (
            <div className="success-message">
              ✅ {successMessage}
            </div>
          )}
        </section>
      )}

      {page === "tracking" && (
        <section className="content-section">
          <h3 className="section-title">Order Tracking</h3>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Crop</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {demoOrders.map(o => (
                <tr key={o.id}>
                  <td><strong>{o.id}</strong></td>
                  <td>{o.crop}</td>
                  <td>{o.quantity}</td>
                  <td>
                    <span className={`status-badge status-${o.status.toLowerCase()}`}>
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {page === "payment" && (
        <section className="content-section">
          <h3 className="section-title">Payment Details</h3>
          <div className="payment-info">
            <div className="payment-row">
              <span className="payment-label">💰 Amount:</span>
              <span className="payment-value">{paymentDemo.amount}</span>
            </div>
            <div className="payment-row">
              <span className="payment-label">💳 Payment Mode:</span>
              <span className="payment-value">{paymentDemo.mode}</span>
            </div>
            <div className="payment-row">
              <span className="payment-label">✅ Status:</span>
              <span className="status-badge status-completed">
                {paymentDemo.status}
              </span>
            </div>
            <div className="payment-row">
              <span className="payment-label">🔖 Transaction ID:</span>
              <span className="payment-value">{paymentDemo.txn}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default BuyerPortal;