import React, { useState } from "react";
import "../css/storage.css";

function Storage() {
  const STORAGE_FACILITIES = [
    { id: 1, name: "Chennai Warehouse", location: "Chennai, Tamil Nadu", capacity: "500 tons", availability: "200 tons" },
    { id: 2, name: "Coimbatore Granary", location: "Coimbatore, Tamil Nadu", capacity: "300 tons", availability: "150 tons" },
    { id: 3, name: "Madurai Cold Storage", location: "Madurai, Tamil Nadu", capacity: "1000 tons", availability: "800 tons" },
    { id: 4, name: "Mumbai Warehouse", location: "Mumbai, Maharashtra", capacity: "700 tons", availability: "600 tons" },
  ];

  const tnStorages = STORAGE_FACILITIES.filter(storage =>
    storage.location.toLowerCase().includes("tamil nadu")
  );

  const getAvailabilityClass = (availability) => {
    const value = parseInt(availability);
    if (value >= 500) return "availability-high";
    if (value >= 200) return "availability-medium";
    return "availability-low";
  };

  return (
    <div className="storage-container">
      <h2 className="storage-title">Available Storages in Tamil Nadu</h2>
      
      <div className="filter-section">
        <span className="filter-badge">📍 Filtered: Tamil Nadu</span>
      </div>

      <ul className="storage-list">
        {tnStorages.length === 0 ? (
          <li className="no-storage-message">
            No storages found in Tamil Nadu.
          </li>
        ) : (
          tnStorages.map(storage => (
            <li key={storage.id} className="storage-item">
              <div className="storage-name">{storage.name}</div>
              
              <div className="storage-detail">
                <span className="detail-icon">📍</span>
                <span className="detail-label">Location:</span>
                <span className="detail-value">{storage.location}</span>
              </div>
              
              <div className="storage-stats">
                <div className="stat-box">
                  <div className="stat-label">Total Capacity</div>
                  <div className="stat-value">{storage.capacity}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Available Space</div>
                  <div className={`stat-value ${getAvailabilityClass(storage.availability)}`}>
                    {storage.availability}
                  </div>
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default Storage;