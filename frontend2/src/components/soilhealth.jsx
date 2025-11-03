import React, { useState, useEffect } from "react";
import "../css/soilhealth.css";

function SoilHealth() {
  const [language, setLanguage] = useState("English");
  const [profileOpen, setProfileOpen] = useState(false);
  const [formData, setFormData] = useState({
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
    zinc: "",
    iron: "",
    copper: "",
    manganese: "",
    boron: "",
    sulphur: ""
  });

  const [soilHealth, setSoilHealth] = useState("");
  const [suggestions, setSuggestions] = useState([]);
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
      navAbout: "About",
      navServices: "Services",
      navContact: "Contact",
      navProfile: "Profile",
      profileName: "Name:",
      profileEmail: "Email:",
      profilePhone: "Phone:",
      profileLogout: "Logout",
      title: "Soil Health Analysis",
      subtitle: "Enter soil parameters to get health status and recommendations",
      macroNutrients: "Macro Nutrients",
      microNutrients: "Micro Nutrients",
      environmentalFactors: "Environmental Factors",
      nitrogen: "Nitrogen (N)",
      phosphorus: "Phosphorus (P)",
      potassium: "Potassium (K)",
      zinc: "Zinc (Zn)",
      iron: "Iron (Fe)",
      copper: "Copper (Cu)",
      manganese: "Manganese (Mn)",
      boron: "Boron (B)",
      sulphur: "Sulphur (S)",
      temperature: "Temperature",
      humidity: "Humidity",
      ph: "pH Level",
      rainfall: "Rainfall",
      calculateBtn: "Calculate Soil Health",
      resetBtn: "Reset Form",
      analyzing: "Analyzing...",
      analyzingMsg: "Analyzing soil parameters...",
      healthStatus: "Soil Health Status",
      recommendations: "Recommendations",
      optimalMsg: "All nutrients are at optimal levels. Your soil is in excellent condition!",
      userName: "Farmer Name",
      userEmail: "farmer@example.com",
      userPhone: "+91 98765 43210"
    },
    தமிழ்: {
      logoText: "🌾 FarmBuddy AI",
      navHome: "முகப்பு",
      navAbout: "பற்றி",
      navServices: "சேவைகள்",
      navContact: "தொடர்பு",
      navProfile: "சுயவிவரம்",
      profileName: "பெயர்:",
      profileEmail: "மின்னஞ்சல்:",
      profilePhone: "தொலைபேசி:",
      profileLogout: "வெளியேறு",
      title: "மண் சுகாதார பகுப்பாய்வு",
      subtitle: "சுகாதார நிலை மற்றும் பரிந்துரைகளைப் பெற மண் அளவுருக்களை உள்ளிடவும்",
      macroNutrients: "மேக்ரோ ஊட்டச்சத்துக்கள்",
      microNutrients: "மைக்ரோ ஊட்டச்சத்துக்கள்",
      environmentalFactors: "சுற்றுச்சூழல் காரணிகள்",
      nitrogen: "நைட்ரஜன் (N)",
      phosphorus: "பாஸ்பரஸ் (P)",
      potassium: "பொட்டாசியம் (K)",
      zinc: "துத்தநாகம் (Zn)",
      iron: "இரும்பு (Fe)",
      copper: "தாமிரம் (Cu)",
      manganese: "மாங்கனீசு (Mn)",
      boron: "போரான் (B)",
      sulphur: "கந்தகம் (S)",
      temperature: "வெப்பநிலை",
      humidity: "ஈரப்பதம்",
      ph: "pH அளவு",
      rainfall: "மழைப்பொழிவு",
      calculateBtn: "மண் ஆரோக்கியத்தைக் கணக்கிடுங்கள்",
      resetBtn: "படிவத்தை மீட்டமை",
      analyzing: "பகுப்பாய்வு செய்கிறது...",
      analyzingMsg: "மண் அளவுருக்களை பகுப்பாய்வு செய்கிறது...",
      healthStatus: "மண் சுகாதார நிலை",
      recommendations: "பரிந்துரைகள்",
      optimalMsg: "அனைத்து ஊட்டச்சத்துக்களும் உகந்த அளவில் உள்ளன. உங்கள் மண் சிறந்த நிலையில் உள்ளது!",
      userName: "விவசாயி பெயர்",
      userEmail: "farmer@example.com",
      userPhone: "+91 98765 43210"
    }
  };

  const t = translations[language];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSoilHealth("");
    setSuggestions([]);

    const manualInput = [
      formData.zinc,
      formData.iron,
      formData.copper,
      formData.manganese,
      formData.boron,
      formData.sulphur,
      formData.nitrogen,
      formData.phosphorus,
      formData.potassium,
      formData.temperature,
      formData.humidity,
      formData.ph,
      formData.rainfall
    ].join(",");

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("manual_input", manualInput);

      const response = await fetch("http://localhost:8000/soil/predict", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        const json = await response.json();
        throw new Error(json.detail || "Failed to fetch soil health data");
      }

      const data = await response.json();
      setSoilHealth(data.soil_health);
      setSuggestions(data.suggestions);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleReset = () => {
    setFormData({
      nitrogen: "",
      phosphorus: "",
      potassium: "",
      temperature: "",
      humidity: "",
      ph: "",
      rainfall: "",
      zinc: "",
      iron: "",
      copper: "",
      manganese: "",
      boron: "",
      sulphur: ""
    });
    setSoilHealth("");
    setSuggestions([]);
    setError("");
  };

  const handleLogout = () => {
    window.location.href = "/";
  };

  const handleHome = () => {
    window.location.href = "/dashboard";
  };

  return (
    <div className="soil-page-wrapper">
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
      

      {/* Main Content */}
      <div className="soil-health-container">
        <div className="soil-header">
          <h2>🌱 {t.title}</h2>
          <p className="soil-subtitle">{t.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="soil-form">
          <div className="form-grid">
            {/* Macro Nutrients Section */}
            <div className="section-header">
              <h3>{t.macroNutrients}</h3>
            </div>
            
            <div className="input-group">
              <label htmlFor="nitrogen">{t.nitrogen}</label>
              <input
                type="number"
                id="nitrogen"
                name="nitrogen"
                value={formData.nitrogen}
                onChange={handleInputChange}
                placeholder="kg/ha"
                step="0.01"
                required
              />
              <span className="input-unit">kg/ha</span>
            </div>

            <div className="input-group">
              <label htmlFor="phosphorus">{t.phosphorus}</label>
              <input
                type="number"
                id="phosphorus"
                name="phosphorus"
                value={formData.phosphorus}
                onChange={handleInputChange}
                placeholder="kg/ha"
                step="0.01"
                required
              />
              <span className="input-unit">kg/ha</span>
            </div>

            <div className="input-group">
              <label htmlFor="potassium">{t.potassium}</label>
              <input
                type="number"
                id="potassium"
                name="potassium"
                value={formData.potassium}
                onChange={handleInputChange}
                placeholder="kg/ha"
                step="0.01"
                required
              />
              <span className="input-unit">kg/ha</span>
            </div>

            {/* Micro Nutrients Section */}
            <div className="section-header full-width">
              <h3>{t.microNutrients}</h3>
            </div>

            <div className="input-group">
              <label htmlFor="zinc">{t.zinc}</label>
              <input
                type="number"
                id="zinc"
                name="zinc"
                value={formData.zinc}
                onChange={handleInputChange}
                placeholder="ppm"
                step="0.01"
                required
              />
              <span className="input-unit">ppm</span>
            </div>

            <div className="input-group">
              <label htmlFor="iron">{t.iron}</label>
              <input
                type="number"
                id="iron"
                name="iron"
                value={formData.iron}
                onChange={handleInputChange}
                placeholder="ppm"
                step="0.01"
                required
              />
              <span className="input-unit">ppm</span>
            </div>

            <div className="input-group">
              <label htmlFor="copper">{t.copper}</label>
              <input
                type="number"
                id="copper"
                name="copper"
                value={formData.copper}
                onChange={handleInputChange}
                placeholder="ppm"
                step="0.01"
                required
              />
              <span className="input-unit">ppm</span>
            </div>

            <div className="input-group">
              <label htmlFor="manganese">{t.manganese}</label>
              <input
                type="number"
                id="manganese"
                name="manganese"
                value={formData.manganese}
                onChange={handleInputChange}
                placeholder="ppm"
                step="0.01"
                required
              />
              <span className="input-unit">ppm</span>
            </div>

            <div className="input-group">
              <label htmlFor="boron">{t.boron}</label>
              <input
                type="number"
                id="boron"
                name="boron"
                value={formData.boron}
                onChange={handleInputChange}
                placeholder="ppm"
                step="0.01"
                required
              />
              <span className="input-unit">ppm</span>
            </div>

            <div className="input-group">
              <label htmlFor="sulphur">{t.sulphur}</label>
              <input
                type="number"
                id="sulphur"
                name="sulphur"
                value={formData.sulphur}
                onChange={handleInputChange}
                placeholder="ppm"
                step="0.01"
                required
              />
              <span className="input-unit">ppm</span>
            </div>

            {/* Environmental Factors Section */}
            <div className="section-header full-width">
              <h3>{t.environmentalFactors}</h3>
            </div>

            <div className="input-group">
              <label htmlFor="temperature">{t.temperature}</label>
              <input
                type="number"
                id="temperature"
                name="temperature"
                value={formData.temperature}
                onChange={handleInputChange}
                placeholder="°C"
                step="0.1"
                required
              />
              <span className="input-unit">°C</span>
            </div>

            <div className="input-group">
              <label htmlFor="humidity">{t.humidity}</label>
              <input
                type="number"
                id="humidity"
                name="humidity"
                value={formData.humidity}
                onChange={handleInputChange}
                placeholder="%"
                step="0.1"
                min="0"
                max="100"
                required
              />
              <span className="input-unit">%</span>
            </div>

            <div className="input-group">
              <label htmlFor="ph">{t.ph}</label>
              <input
                type="number"
                id="ph"
                name="ph"
                value={formData.ph}
                onChange={handleInputChange}
                placeholder="0-14"
                step="0.1"
                min="0"
                max="14"
                required
              />
              <span className="input-unit">pH</span>
            </div>

            <div className="input-group">
              <label htmlFor="rainfall">{t.rainfall}</label>
              <input
                type="number"
                id="rainfall"
                name="rainfall"
                value={formData.rainfall}
                onChange={handleInputChange}
                placeholder="mm"
                step="0.1"
                required
              />
              <span className="input-unit">mm</span>
            </div>
          </div>

          <div className="button-group">
            <button type="submit" className="calculate-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {t.analyzing}
                </>
              ) : (
                <>
                  🔬 {t.calculateBtn}
                </>
              )}
            </button>
            <button type="button" className="reset-btn" onClick={handleReset}>
              🔄 {t.resetBtn}
            </button>
          </div>
        </form>

        {loading && (
          <div className="loading-message">
            <span className="spinner"></span>
            {t.analyzingMsg}
          </div>
        )}

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {soilHealth && (
          <div className="results-container">
            <div className="health-status">
              <h3>{t.healthStatus}</h3>
              <div className={`health-badge ${soilHealth.toLowerCase().replace(/\s+/g, '-')}`}>
                {soilHealth}
              </div>
            </div>

            <div className="suggestions-section">
              <h3>💡 {t.recommendations}</h3>
              {suggestions.length > 0 ? (
                <ul className="suggestions-list">
                  {suggestions.map((sugg, idx) => (
                    <li key={idx} className="suggestion-item">
                      <span className="suggestion-icon">✓</span>
                      {suggestions}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="optimal-message">
                  <span className="check-icon">✅</span>
                  <p>{t.optimalMsg}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SoilHealth;