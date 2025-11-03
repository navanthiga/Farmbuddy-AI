import React, { useEffect, useState } from "react";
import "../css/weather.css";

function Weather() {
  const [language, setLanguage] = useState("English");
  const [profileOpen, setProfileOpen] = useState(false);
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState("");
  const [advice, setAdvice] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Initialize Google Translate
  useEffect(() => {
    const addGoogleTranslateScript = () => {
      if (!document.getElementById('google-translate-script')) {
        const script = document.createElement('script');
        script.id = 'google-translate-script';
        script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        document.body.appendChild(script);
      }
    };

    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,ta',
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
          autoDisplay: false
        },
        'google_translate_element'
      );
    };

    addGoogleTranslateScript();
  }, []);

  useEffect(() => {
    fetch("http://localhost:8000/weather/cities")
      .then(res => res.json())
      .then(data => setCities(data.cities))
      .catch(() => setError("Failed to load cities"));
  }, []);

  const toggleLanguage = () => {
    const newLang = language === "English" ? "தமிழ்" : "English";
    setLanguage(newLang);
    
    // Trigger Google Translate
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = newLang === "English" ? "en" : "ta";
      select.dispatchEvent(new Event('change'));
    }
  };

  const translations = {
    English: {
      logoText: "🌾 FarmBuddy AI",
      navHome: "Home",
      navProfile: "Profile",
      profileName: "Name:",
      profileEmail: "Email:",
      profilePhone: "Phone:",
      profileLogout: "Logout",
      title: "Weather & Farm Advice",
      subtitle: "Get 7-day weather forecast and agricultural activity recommendations",
      selectDistrict: "Select District",
      getAdviceBtn: "Get Weather Advice",
      loadingMsg: "Loading weather data...",
      noAdvice: "No advice available",
      errorMsg: "Please select a district",
      weatherForecast: "Weather Forecast & Recommendations",
      userName: "Farmer Name",
      userEmail: "farmer@example.com",
      userPhone: "+91 98765 43210"
    },
    தமிழ்: {
      logoText: "🌾 FarmBuddy AI",
      navHome: "முகப்பு",
      navProfile: "சுயவிவரம்",
      profileName: "பெயர்:",
      profileEmail: "மின்னஞ்சல்:",
      profilePhone: "தொலைபேசி:",
      profileLogout: "வெளியேறு",
      title: "வானிலை மற்றும் பண்ணை ஆலோசனை",
      subtitle: "7 நாள் வானிலை முன்னறிவிப்பு மற்றும் விவசாய நடவடிக்கை பரிந்துரைகள்",
      selectDistrict: "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்",
      getAdviceBtn: "வானிலை ஆலோசனையைப் பெறுங்கள்",
      loadingMsg: "வானிலை தரவை ஏற்றுகிறது...",
      noAdvice: "ஆலோசனை கிடைக்கவில்லை",
      errorMsg: "தயவுசெய்து மாவட்டத்தைத் தேர்ந்தெடுக்கவும்",
      weatherForecast: "வானிலை முன்னறிவிப்பு மற்றும் பரிந்துரைகள்",
      userName: "விவசாயி பெயர்",
      userEmail: "farmer@example.com",
      userPhone: "+91 98765 43210"
    }
  };

  const t = translations[language];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!city) {
      setError(t.errorMsg);
      return;
    }
    setError("");
    setLoading(true);
    setAdvice([]);

    try {
      const response = await fetch("http://localhost:8000/weather/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city }),
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setAdvice(data.advice);
      }
    } catch {
      setError("Failed to fetch weather advice");
    }
    setLoading(false);
  };

  const handleLogout = () => {
    window.location.href = "/";
  };

  const handleHome = () => {
    window.location.href = "/dashboard";
  };

  return (
    <div className="weather-page-wrapper">
      {/* Header */}
      <header className="dashboard-header">
        <div className="logo-text">{t.logoText}</div>
        <nav className="header-nav">
          <button className="nav-btn" onClick={handleHome}>
            🏠 {t.navHome}
          </button>
          <button className="nav-btn language-toggle" onClick={toggleLanguage}>
            🌐 {language === "English" ? "தமிழ்" : "English"}
          </button>
          <div className="profile-section">
            <button 
              className="profile-btn" 
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <span className="profile-icon">👤</span>
              {t.navProfile}
              <span className={`dropdown-arrow ${profileOpen ? 'open' : ''}`}>▼</span>
            </button>
            {profileOpen && (
              <div className="profile-dropdown">
                <div className="profile-info">
                  <div className="profile-detail">
                    <strong>👤 {t.profileName}</strong> {t.userName}
                  </div>
                  <div className="profile-detail">
                    <strong>📧 {t.profileEmail}</strong> {t.userEmail}
                  </div>
                  <div className="profile-detail">
                    <strong>📱 {t.profilePhone}</strong> {t.userPhone}
                  </div>
                </div>
                <button className="dropdown-logout" onClick={handleLogout}>
                  🚪 {t.profileLogout}
                </button>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Hidden Google Translate Element */}
      <div id="google_translate_element" style={{ display: 'none' }}></div>

      {/* Main Content */}
      <div className="weather-container">
        <div className="weather-header">
          <h2>🌦️ {t.title}</h2>
          <p className="weather-subtitle">{t.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="weather-form">
          <div className="form-content">
            <div className="select-wrapper">
              <label htmlFor="city-select">📍 {t.selectDistrict}</label>
              <select 
                id="city-select"
                value={city} 
                onChange={e => setCity(e.target.value)}
                className="city-select"
              >
                <option value="">{t.selectDistrict}</option>
                {cities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {t.loadingMsg}
                </>
              ) : (
                <>
                  🌤️ {t.getAdviceBtn}
                </>
              )}
            </button>
          </div>
        </form>

        {loading && (
          <div className="loading-message">
            <span className="spinner"></span>
            {t.loadingMsg}
          </div>
        )}

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}
{advice.length > 0 && (
  <div className="results-container">
    <div className="results-header">
      <h3>📊 {t.weatherForecast}</h3>
      <p className="forecast-period">7-Day Forecast for {city}</p>
    </div>
    
    <div className="weather-cards-grid">
      {advice.map((item, idx) => {
        console.log("Processing item:", item); // Debug log
        
        // Parse date - "📅 Sat, Nov 01"
        const dateMatch = item.match(/📅\s*([A-Za-z]+),\s*([A-Za-z]+\s+\d+)/);
        
        // Extract temperature values - "🌡 Temps → Morning: 26.1°C, Afternoon: 32.5°C..."
        const morningTemp = item.match(/Morning:\s*([\d.]+°C)/);
        const afternoonTemp = item.match(/Afternoon:\s*([\d.]+°C)/);
        const eveningTemp = item.match(/Evening:\s*([\d.]+°C)/);
        const nightTemp = item.match(/Night:\s*([\d.]+°C)/);
        
        // Extract humidity values - "💧 Humidity → Morning: 95%, Afternoon: 60%..."
        const humiditySection = item.match(/💧 Humidity[^|]+/);
        let morningHum, afternoonHum, eveningHum, nightHum;
        
        if (humiditySection) {
          const humText = humiditySection[0];
          morningHum = humText.match(/Morning:\s*(\d+%)/);
          afternoonHum = humText.match(/Afternoon:\s*(\d+%)/);
          eveningHum = humText.match(/Evening:\s*(\d+%)/);
          nightHum = humText.match(/Night:\s*(\d+%)/);
        }
        
        // Extract all advice/warnings
        const hasIrrigation = item.includes('irrigation needed');
        const hasGoodMoisture = item.includes('good for soil moisture');
        const hasFungalRisk = item.includes('fungal risk');
        const hasModerateRain = item.includes('Moderate rain');
        const hasLowRain = item.includes('Low rain');

        return (
          <div key={idx} className="weather-card">
            {/* Card Header */}
            <div className="card-header">
              <div className="day-badge">
                {dateMatch ? (
                  <>
                    <span className="day-name">{dateMatch[1]}</span>
                    <span className="date">{dateMatch[2]}</span>
                  </>
                ) : (
                  <span className="day-name">Day {idx + 1}</span>
                )}
              </div>
              <div className="weather-icon">
                {hasModerateRain ? '🌧️' : hasLowRain ? '🌦️' : '☀️'}
              </div>
            </div>

            {/* Temperature Section */}
            {(morningTemp || afternoonTemp || eveningTemp || nightTemp) && (
              <div className="info-section">
                <div className="section-header">
                  <span className="section-icon">🌡️</span>
                  <span className="section-title">Temperature</span>
                </div>
                <div className="temp-grid">
                  {morningTemp && (
                    <div className="temp-item">
                      <span className="temp-label">🌅 Morning</span>
                      <span className="temp-value">{morningTemp[1]}</span>
                    </div>
                  )}
                  {afternoonTemp && (
                    <div className="temp-item">
                      <span className="temp-label">☀️ Afternoon</span>
                      <span className="temp-value">{afternoonTemp[1]}</span>
                    </div>
                  )}
                  {eveningTemp && (
                    <div className="temp-item">
                      <span className="temp-label">🌆 Evening</span>
                      <span className="temp-value">{eveningTemp[1]}</span>
                    </div>
                  )}
                  {nightTemp && (
                    <div className="temp-item">
                      <span className="temp-label">🌙 Night</span>
                      <span className="temp-value">{nightTemp[1]}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Humidity Section */}
            {(morningHum || afternoonHum || eveningHum || nightHum) && (
              <div className="info-section">
                <div className="section-header">
                  <span className="section-icon">💧</span>
                  <span className="section-title">Humidity</span>
                </div>
                <div className="humidity-grid">
                  {morningHum && (
                    <div className="humidity-item">
                      <span className="hum-label">Morning</span>
                      <span className="hum-value">{morningHum[1]}</span>
                    </div>
                  )}
                  {afternoonHum && (
                    <div className="humidity-item">
                      <span className="hum-label">Afternoon</span>
                      <span className="hum-value">{afternoonHum[1]}</span>
                    </div>
                  )}
                  {eveningHum && (
                    <div className="humidity-item">
                      <span className="hum-label">Evening</span>
                      <span className="hum-value">{eveningHum[1]}</span>
                    </div>
                  )}
                  {nightHum && (
                    <div className="humidity-item">
                      <span className="hum-label">Night</span>
                      <span className="hum-value">{nightHum[1]}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Weather Conditions & Advice */}
            <div className="info-section">
              <div className="section-header">
                <span className="section-icon">🌾</span>
                <span className="section-title">Farming Advice</span>
              </div>
              <div className="advice-list">
                {hasModerateRain && (
                  <div className="advice-item good">
                    <span className="advice-icon">🌧️</span>
                    <span>Moderate rain — good for soil moisture</span>
                  </div>
                )}
                {hasLowRain && (
                  <div className="advice-item warning">
                    <span className="advice-icon">💧</span>
                    <span>Low rain — irrigation needed</span>
                  </div>
                )}
                {hasFungalRisk && (
                  <div className="advice-item alert">
                    <span className="advice-icon">⚠️</span>
                    <span>High humidity — possible fungal risk</span>
                  </div>
                )}
                {item.includes('Wind normal') && (
                  <div className="advice-item normal">
                    <span className="advice-icon">🍃</span>
                    <span>Wind conditions normal</span>
                  </div>
                )}
              </div>
            </div>

            {/* Recommendations Footer */}
            <div className="card-footer">
              {hasIrrigation && (
                <div className="recommendation irrigation">
                  <span className="rec-icon">💧</span>
                  <span>Irrigation Required</span>
                </div>
              )}
              {hasGoodMoisture && (
                <div className="recommendation good-moisture">
                  <span className="rec-icon">✓</span>
                  <span>Good Soil Moisture</span>
                </div>
              )}
              {hasFungalRisk && (
                <div className="recommendation fungal-risk">
                  <span className="rec-icon">🛡️</span>
                  <span>Monitor for Fungus</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
)}

      </div>
    </div>
  );
}

export default Weather;