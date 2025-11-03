import React, { useState } from "react";
import "../css/pestdetection.css"; // Add this import

function PestDetection() {
  const [crop, setCrop] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState("");

  const getEndpointForCrop = (crop) => {
    if (crop.toLowerCase().includes("sugarcane")) return "sugarcane";
    if (crop.toLowerCase().includes("blackgram") || crop.toLowerCase().includes("black gram")) return "blackgram";
    if (crop.toLowerCase().includes("cotton")) return "cotton";
    if (crop.toLowerCase().includes("rice")) return "rice";
    if (crop.toLowerCase().includes("banana")) return "banana";
    if (crop.toLowerCase().includes("turmeric")) return "turmeric";
    if (crop.toLowerCase().includes("maize")) return "maize";
    if (crop.toLowerCase().includes("groundnut")) return "groundnut";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload an image.");
      return;
    }
    if (!crop) {
      setError("Please select a crop.");
      return;
    }
    setError("");
    setLoading(true);
    setPrediction(null);

    const endpoint = getEndpointForCrop(crop);
    if (!endpoint) {
      setError(`No prediction model available for crop: ${crop}`);
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`http://localhost:8000/predict_${endpoint}`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Prediction failed");
      }
      const result = await response.json();
      setPrediction(result);
    } catch (err) {
      setError("Prediction Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pest-detection-container">
      <div className="pest-header">
        <h2>🔍 Pest and Disease Detection</h2>
        <p className="pest-subtitle">Upload a leaf image to detect pests and diseases</p>
      </div>

      <form onSubmit={handleSubmit} className="pest-form">
        <div className="form-section">
          <label htmlFor="crop">Select Crop:</label>
          <select
            id="crop"
            className="crop-select"
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            required
          >
            <option value="">--Select Crop--</option>
            <option value="BlackGram">Black Gram</option>
            <option value="Sugarcane">Sugarcane</option>
            <option value="Cotton">Cotton</option>
            <option value="Rice">Rice</option>
            <option value="banana">Banana</option>
            <option value="turmeric">Turmeric</option>
            <option value="maize">Maize</option>
            <option value="groundnut">Groundnut</option>
          </select>
        </div>

        <div className="form-section">
          <label htmlFor="image">Upload Leaf Image:</label>
          <div className="file-input-wrapper">
            <label htmlFor="image" className="file-input-label">
              <span className="upload-icon">📁</span>
              {file ? file.name : "Choose an image file"}
            </label>
            <input
              type="file"
              id="image"
              className="file-input"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              required
            />
          </div>
          {file && <div className="file-name">Selected: {file.name}</div>}
        </div>

        <button type="submit" className="detect-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner"></span>
              Analyzing...
            </>
          ) : (
            <>
              🔬 Detect Pest/Disease
            </>
          )}
        </button>
      </form>

      {loading && (
        <div className="loading-message">
          <span className="spinner"></span>
          Analyzing your crop image...
        </div>
      )}

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {prediction && (
        <div className="prediction-results">
          <div className="results-header">
            <h3>Detection Results</h3>
          </div>

          <div className="result-details">
            <div className="result-card">
              <div className="result-label">Detected Class</div>
              <div className="result-value">{prediction.pred_class}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Confidence Level</div>
              <div className="result-value confidence-value">{prediction.confidence}%</div>
            </div>
          </div>

          {prediction.image_path && (
            <div className="uploaded-image-container">
              <img
                src={`http://localhost:8000${prediction.image_path}`}
                alt="Uploaded Leaf"
                className="uploaded-image"
              />
              <p className="image-caption">Analyzed Image</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default PestDetection;