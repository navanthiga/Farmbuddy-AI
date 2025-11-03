import React, { useEffect, useState } from "react";
import "../css/biogasplantfinder.css";

const API_BASE = "http://127.0.0.1:8000"; // Change if your FastAPI runs elsewhere

function BiogasPlantFinder() {
  const [districts, setDistricts] = useState([]);
  const [district, setDistrict] = useState("");
  const [status, setStatus] = useState("");
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load districts from backend on mount
  useEffect(() => {
    fetch(`${API_BASE}/biomass/districts`)
      .then((res) => res.json())
      .then((data) => setDistricts(data))
      .catch(() => setError("Failed to load districts."));
  }, []);

  const fetchPlants = async () => {
    if (!district && !status) {
      setError("Please select at least a district or status.");
      return;
    }

    setError("");
    setLoading(true);
    setPlants([]);

    const params = new URLSearchParams();
    if (district) params.append("district", district);
    if (status) params.append("status", status);

    try {
      const res = await fetch(`${API_BASE}/biomass/plants?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json();
        setError(errData.detail || "No data found.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      setPlants(data);
    } catch (err) {
      setError("Error fetching plants.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="biogas-container">
      <div className="biogas-card">
        <h1 className="biogas-title">
          🌿 Tamil Nadu Biogas Plant Finder
        </h1>

        {/* Dropdowns */}
        <div className="biogas-form-grid">
          {/* District */}
          <div className="biogas-form-group">
            <label className="biogas-label">
              Select District
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="biogas-select"
            >
              <option value="">-- Choose a district --</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="biogas-form-group">
            <label className="biogas-label">
              Select Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="biogas-select"
            >
              <option value="">-- Choose a status (optional) --</option>
              <option value="active">Active</option>
              <option value="under construction">Under Construction</option>
              <option value="proposed">Proposed</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Search Button */}
        <div className="biogas-button-wrapper">
          <button
            onClick={fetchPlants}
            className="biogas-search-button"
          >
            🔍 Search Biogas Plants
          </button>
        </div>

        {/* Status messages */}
        {loading && (
          <p className="biogas-loading">🔄 Fetching data...</p>
        )}
        {error && (
          <p className="biogas-error">{error}</p>
        )}

        {/* Results */}
        {plants.length > 0 && (
          <div className="biogas-results">
            <h2 className="biogas-results-title">
              🌾 Found {plants.length} plant{plants.length > 1 ? "s" : ""}
            </h2>
            <div className="biogas-table-wrapper">
              <table className="biogas-table">
                <thead className="biogas-table-header">
                  <tr>
                    {Object.keys(plants[0]).map((key) => (
                      <th key={key} className="biogas-table-th">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {plants.map((p, i) => (
                    <tr key={i} className="biogas-table-row">
                      {Object.values(p).map((v, j) => (
                        <td key={j} className="biogas-table-td">
                          {v ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BiogasPlantFinder;