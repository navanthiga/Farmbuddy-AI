import React, { useState } from "react";
import "../css/marketlinkage.css";

function MarketLinkage() {
  const [page, setPage] = useState("availableOrders");
  
  const paymentDemo = {
    amount: "₹50,000",
    mode: "UPI",
    status: "Completed",
    txn: "TXN99881"
  };  
  
  const demoOrders = [
    { id: "ORD123", crop: "Wheat", quantity: "5 tons", status: "Shipped" },
    { id: "ORD124", crop: "Rice", quantity: "2 tons", status: "Pending" }
  ];

  const availableOrders = [
    { crop: "Wheat", quantity: "10 tons", location: "Chennai" },
    { crop: "Rice", quantity: "5 tons", location: "Madurai" },
    { crop: "Tomatoes", quantity: "100 boxes", location: "Coimbatore" }
  ];

  return (
    <div className="market-linkage-container">
      <h2 className="market-title">Market Linkage</h2>
      
      <div className="market-navigation">
        <button 
          className={`market-nav-button ${page === "availableOrders" ? "active" : ""}`}
          onClick={() => setPage("availableOrders")}
        >
          📋 Available Orders
        </button>
        <button 
          className={`market-nav-button ${page === "orderTracking" ? "active" : ""}`}
          onClick={() => setPage("orderTracking")}
        >
          🚚 Order Tracking
        </button>
        <button 
          className={`market-nav-button ${page === "payments" ? "active" : ""}`}
          onClick={() => setPage("payments")}
        >
          💰 Payments
        </button>
      </div>

      {page === "availableOrders" && (
        <div className="market-content-section">
          <h3 className="section-heading">
            <span>📦</span> Available Orders
          </h3>
          <ul className="orders-list">
            {availableOrders.map((order, index) => (
              <li key={index} className="order-list-item">
                <span className="order-text">
                  <strong>{order.crop}</strong> - {order.quantity} - {order.location}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {page === "orderTracking" && (
        <section className="market-content-section">
          <h3 className="section-heading">
            <span>🚚</span> Order Tracking
          </h3>
          <table className="tracking-table">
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

      {page === "payments" && (
        <section className="market-content-section">
          <h3 className="section-heading">
            <span>💳</span> Payment Details
          </h3>
          <div className="payment-details">
            <div className="payment-detail-row">
              <div className="payment-label-wrapper">
                <span className="payment-icon">💰</span>
                <span className="payment-label">Amount:</span>
              </div>
              <span className="payment-value">{paymentDemo.amount}</span>
            </div>
            <div className="payment-detail-row">
              <div className="payment-label-wrapper">
                <span className="payment-icon">💳</span>
                <span className="payment-label">Payment Mode:</span>
              </div>
              <span className="payment-value">{paymentDemo.mode}</span>
            </div>
            <div className="payment-detail-row">
              <div className="payment-label-wrapper">
                <span className="payment-icon">✅</span>
                <span className="payment-label">Status:</span>
              </div>
              <span className="payment-status-complete">{paymentDemo.status}</span>
            </div>
            <div className="payment-detail-row">
              <div className="payment-label-wrapper">
                <span className="payment-icon">🔖</span>
                <span className="payment-label">Transaction ID:</span>
              </div>
              <span className="payment-value">{paymentDemo.txn}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default MarketLinkage;