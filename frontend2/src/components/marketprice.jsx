import React, { useState } from 'react';
import { getMarket } from '../services/get_market';
import '../css/marketprice.css';

function MarketPrice() {
    const [district, setDistrict] = useState('Ariyalur');
    const [crop, setCrop] = useState('Banana');
    const [forecastData, setForecastData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const districts = [
        "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", 
        "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", 
        "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", 
        "Nagapattinam", "Namakkal", "Perambalur", "Pudukottai", "Ramanathapuram", 
        "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", 
        "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", 
        "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", 
        "Viluppuram", "Virudhunagar"
    ];

    const crops = [
        "Banana", "Black Gram", "Coffee", "Cotton", "Groundnut", 
        "Maize", "Rice", "Sugarcane", "Tea", "Turmeric"
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setForecastData([]);
        
        try {
            const data = await getMarket({ district, crop });
            console.log('Forecast data:', data);
            
            if (data && data.length > 0) {
                setForecastData(data);
            } else {
                setError('No forecast data available for the selected options.');
            }
        } catch (err) {
            console.error('Error fetching market data:', err);
            setError('Failed to fetch market forecast. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getAveragePrice = () => {
        if (forecastData.length === 0) return 0;
        const sum = forecastData.reduce((acc, entry) => acc + entry.forecast_price, 0);
        return (sum / forecastData.length).toFixed(2);
    };

    const getMinMaxPrice = () => {
        if (forecastData.length === 0) return { min: 0, max: 0 };
        const prices = forecastData.map(entry => entry.forecast_price);
        return {
            min: Math.min(...prices).toFixed(2),
            max: Math.max(...prices).toFixed(2)
        };
    };

    return (
        <div className="market-price-container">
            <div className="market-header">
                <h2>📈 Market Price Forecast</h2>
                <p className="subtitle">Get 30-day price predictions for your crops</p>
            </div>
            
            <form onSubmit={handleSubmit} className="forecast-form">
                <div className="form-grid">
                    <div className="form-group">
                        <label htmlFor="districts">
                            <span className="label-icon">📍</span>
                            Select District
                        </label>
                        <select 
                            id="districts" 
                            name="districts" 
                            value={district} 
                            onChange={e => setDistrict(e.target.value)}
                            required
                            className="form-select"
                        >
                            {districts.map(d => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="marketcrops">
                            <span className="label-icon">🌾</span>
                            Select Crop
                        </label>
                        <select 
                            id="marketcrops" 
                            name="marketcrop" 
                            value={crop} 
                            onChange={e => setCrop(e.target.value)}
                            required
                            className="form-select"
                        >
                            {crops.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                </div>
                
                <button type="submit" disabled={loading} className="submit-btn">
                    {loading ? (
                        <>
                            <span className="spinner"></span>
                            Loading...
                        </>
                    ) : (
                        <>
                            <span>🔍</span>
                            Get Forecast
                        </>
                    )}
                </button>
            </form>

            {error && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                </div>
            )}

            {forecastData.length > 0 && (
                <div className="forecast-results">
                    <div className="results-header">
                        <h3>30-Day Price Forecast</h3>
                        <p className="forecast-info">
                            {crop} in {district}, Tamil Nadu
                        </p>
                    </div>

                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-label">Average Price</div>
                            <div className="stat-value">₹{getAveragePrice()}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Minimum Price</div>
                            <div className="stat-value min">₹{getMinMaxPrice().min}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Maximum Price</div>
                            <div className="stat-value max">₹{getMinMaxPrice().max}</div>
                        </div>
                    </div>

                    <div className="table-container">
                        <table className="forecast-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Predicted Price</th>
                                    <th>Trend</th>
                                </tr>
                            </thead>
                            <tbody>
                                {forecastData.map((entry, index) => {
                                    const trend = index > 0 
                                        ? entry.forecast_price > forecastData[index - 1].forecast_price 
                                            ? '📈' 
                                            : entry.forecast_price < forecastData[index - 1].forecast_price 
                                                ? '📉' 
                                                : '➡️'
                                        : '➡️';
                                    
                                    return (
                                        <tr key={index}>
                                            <td>{new Date(entry.date).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}</td>
                                            <td className="price-cell">₹{entry.forecast_price.toFixed(2)}</td>
                                            <td className="trend-cell">{trend}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MarketPrice;