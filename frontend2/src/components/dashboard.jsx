import React, { useState, useEffect } from 'react';
import { getFarmer } from '../services/get_api';
import { getCurrentUserId } from '../firebaseAuth';
import MarketPrice from './marketprice';
import SoilHealth from './soilhealth';
import Weather from './weather.jsx';
import PestDetection from './pestdetection.jsx';
import FarmerCommunity from './farmercommunity.jsx';
import GovernmentSchemes from './governmentschemes.jsx';
import MarketLinkage from './MarketLinkage.jsx';
import Storage from './Storage.jsx';
import BioMass from './biomass.jsx';
import '../css/dashboard.css';
import dashvid from "../css/dashvideo.mp4";
import chatbot from './chatbot.jsx';

// Import better, more attractive icons
import { 
  FaSeedling,
  FaShieldAlt,
  FaChartLine,
  FaUserFriends,
  FaCloudSunRain,
  FaLandmark,
  FaGlobeAsia,
  FaComments,
  FaHome,
  FaSignOutAlt,
  FaUserCircle,
  FaChevronDown,
  FaWarehouse,
  FaHandshake,
  FaRobot
} from 'react-icons/fa';

// Translation Object
const translations = {
  English: {
    loading: "Loading your dashboard...",
    backToDashboard: "← Back to Dashboard",
    logoText: "🌾 FarmBuddy AI",
    navHome: "Home",
    navFeatures: "Features",
    navChatbot: "AI Assistant",
    navAlerts: "Alerts",
    navProfile: "Profile",
    profileName: "Name:",
    profileLocation: "Location:",
    profileCrops: "Crops:",
    profileLandSize: "Land Size:",
    profileLogout: "Logout",
    notSpecified: "Not specified",
    alertMessage: "⚠ Alert: Heavy rain expected soon! Move your harvest to nearby storage to avoid damage.",
    heroTitle: "FarmBuddy AI",
    heroTagline: "Your Smart Farming Companion 🌱",
    heroSubline: "Revolutionizing agriculture with AI-driven insights.",
    heroTamil: "Your companion that rejuvenates your farming",
    heroExplore: "Explore Features",
    heroKnowMore: "Know More",
    featuresTitle: "Our Features",
    soilHealthTitle: "Soil Health Analysis",
    soilHealthDesc: "Enter soil nutrient composition and get the best crop recommendations",
    pestDetectionTitle: "Pest Detection",
    pestDetectionDesc: "Upload a pest image and get disease identification with solutions",
    marketPriceTitle: "Market Price Forecast",
    marketPriceDesc: "28-day market price forecast to choose the right crop",
    farmerCommunityTitle: "Farmer Community",
    farmerCommunityDesc: "Connect with farmers to share insights and request machinery",
    weatherAlertsTitle: "Weather Alerts",
    weatherAlertsDesc: "7-day weather forecast with agricultural activity advice",
    govSchemesTitle: "Government Schemes",
    govSchemesDesc: "View personalized government schemes available for you",
    marketLinkageTitle: "Market Linkage",
    marketLinkageDesc: "Login as buyer or seller and communicate with e-commerce",
    storageManagementTitle: "Storage Management",
    storageManagementDesc: "Efficiently manage your crop storage",
    aboutTitle: "About Us",
    aboutText: "FarmBuddy AI empowers farmers through artificial intelligence technology, improving efficiency, productivity, and sustainability. We bridge traditional farming with modern technology, ensuring every farmer achieves maximum yield from their land. As your farming companion, we stand with you at every step.",
    footerText: "© 2025 FarmBuddy AI | All Rights Reserved"
  },
  தமிழ்: {
    loading: "உங்கள் டாஷ்போர்டை ஏற்றுகிறது...",
    backToDashboard: "← டாஷ்போர்டுக்குத் திரும்பு",
    logoText: "🌾 FarmBuddy AI",
    navHome: "முகப்பு",
    navFeatures: "அம்சங்கள்",
    navChatbot: "AI உதவியாளர்",
    navAlerts: "எச்சரிக்கைகள்",
    navProfile: "சுயவிவரம்",
    profileName: "பெயர்:",
    profileLocation: "இடம்:",
    profileCrops: "பயிர்கள்:",
    profileLandSize: "நிலப்பரப்பு:",
    profileLogout: "வெளியேறு",
    notSpecified: "குறிப்பிடப்படவில்லை",
    alertMessage: "⚠ எச்சரிக்கை: விரைவில் மழை எதிர்பார்க்கப்படுகிறது! சேதத்தைத் தவிர்க்க உங்கள் அறுவடையை அருகிலுள்ள சேமிப்பகத்திற்கு நகர்த்தவும்.",
    heroTitle: "FarmBuddy AI",
    heroTagline: "உங்கள் ஸ்மார்ட் வேளாண் துணை 🌱",
    heroSubline: "AI சார்ந்த நுண்ணறிவுகளுடன் விவசாயத்தில் புரட்சி",
    heroTamil: "உங்கள் விவசாயத்திற்கு புத்துணர்ச்சி தரும் தோழன்",
    heroExplore: "அம்சங்களை ஆராயுங்கள்",
    heroKnowMore: "மேலும் அறிக",
    featuresTitle: "எங்கள் அம்சங்கள்",
    soilHealthTitle: "மண் ஆரோக்கிய பகுப்பாய்வு",
    soilHealthDesc: "மண்ணின் ஊட்டச்சத்து கலவையை உள்ளிட்டு, சிறந்த பயிர் பரிந்துரைகளைப் பெறுங்கள்",
    pestDetectionTitle: "பூச்சி கண்டறிதல்",
    pestDetectionDesc: "பூச்சியின் படத்தைப் பதிவேற்றி, நோய் மற்றும் தீர்வுகளைப் பெறுங்கள்",
    marketPriceTitle: "சந்தை விலை முன்னறிவிப்பு",
    marketPriceDesc: "28 நாள் சந்தை விலை முன்னறிவிப்புடன் சரியான பயிரைத் தேர்வு செய்யுங்கள்",
    farmerCommunityTitle: "விவசாயிகள் சமூகம்",
    farmerCommunityDesc: "விவசாயிகளுடன் இணைந்து கருத்துகளைப் பகிர்ந்து, இயந்திரங்களைக் கோருங்கள்",
    weatherAlertsTitle: "வானிலை எச்சரிக்கைகள்",
    weatherAlertsDesc: "7 நாள் வானிலை முன்னறிவிப்பு மற்றும் விவசாய நடவடிக்கை ஆலோசனைகள்",
    govSchemesTitle: "அரசு திட்டங்கள்",
    govSchemesDesc: "உங்களுக்கான தனிப்பயனாக்கப்பட்ட அரசு திட்டங்களைப் பார்க்கவும்",
    marketLinkageTitle: "சந்தை இணைப்பு",
    marketLinkageDesc: "வாங்குபவர் அல்லது விற்பனையாளராக உள்நுழைந்து தொடர்பு கொள்ளுங்கள்",
    storageManagementTitle: "சேமிப்பு மேலாண்மை",
    storageManagementDesc: "உங்கள் பயிர் சேமிப்பை திறம்பட நிர்வகிக்கவும்",
    aboutTitle: "எங்களைப் பற்றி",
    aboutText: "FarmBuddy AI என்பது செயற்கை நுண்ணறிவு தொழில்நுட்பத்தின் மூலம் விவசாயிகளுக்கு அதிகாரம் அளிக்கிறது, செயல்திறன், உற்பத்தித்திறன் மற்றும் நிலைத்தன்மையை மேம்படுத்துகிறது. நாங்கள் பாரம்பரிய விவசாயத்தையும் நவீன தொழில்நுட்பத்தையும் இணைத்து, ஒவ்வொரு விவசாயியும் தங்கள் நிலத்திலிருந்து அதிகபட்ச மகசூலைப் பெறுவதை உறுதி செய்கிறோம். உங்கள் விவசாயத் துணையாக, நாங்கள் ஒவ்வொரு படியிலும் உங்களுடன் இருக்கிறோம்.",
    footerText: "© 2025 FarmBuddy AI | அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை"
  }
};

function Dashboard({ onLogout }) {
  const [farmerinfo, setFarmerinfo] = useState(null);
  const [showMarket, setShowMarket] = useState(false);
  const [showSoil, setShowSoil] = useState(false);
  const [showWeather, setShowWeather] = useState(false);
  const [showPest, setShowPest] = useState(false);
  const [showCommunity, setShowCommunity] = useState(false);
  const [showSchemes, setShowSchemes] = useState(false);
  const [showMarketLinkage, setShowMarketLinkage] = useState(false);
  const [showStorage, setShowStorage] = useState(false);
  const [showBioMass, setShowBioMass] = useState(false);
  const [language, setLanguage] = useState('English');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [chatbot, setchatbot] = useState(false);

  // Get current translations
  const t = translations[language];

  useEffect(() => {
    async function fetchData() {
      const uid = getCurrentUserId();
      if (uid) {
        const data = await getFarmer(uid);
        setFarmerinfo(data);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (notifications) {
      const timer = setTimeout(() => setNotifications(false), 10000);
      return () => clearTimeout(timer);
    }
  }, [notifications]);

  const toggleLanguage = () => {
    setLanguage(language === 'English' ? 'தமிழ்' : 'English');
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (!farmerinfo) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t.loading}</p>
      </div>
    );
  }

  // Render different pages
  if (showMarket) {
    return (
      <div>
        <MarketPrice />
        <button className="back-button" onClick={() => setShowMarket(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

  if (showSoil) {
    return (
      <div>
        <SoilHealth />
        <button className="back-button" onClick={() => setShowSoil(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

  if (showWeather) {
    return (
      <div>
        <Weather />
        <button className="back-button" onClick={() => setShowWeather(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

  if (showPest) {
    return (
      <div>
        <PestDetection />
        <button className="back-button" onClick={() => setShowPest(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

  if (showCommunity) {
    return (
      <div>
        <FarmerCommunity />
        <button className="back-button" onClick={() => setShowCommunity(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

  if (showSchemes) {
    return (
      <div>
        <GovernmentSchemes />
        <button className="back-button" onClick={() => setShowSchemes(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

  if (showMarketLinkage) {
    return (
      <div>
        <MarketLinkage />
        <button className="back-button" onClick={() => setShowMarketLinkage(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

  if (showStorage) {
    return (
      <div>
        <Storage />
        <button className="back-button" onClick={() => setShowStorage(false)}>
          {t.backToDashboard}
        </button>
      </div>
    );
  }

if (showBioMass) {
    return (
      <div>
        <BioMass />
        <button className="back-button" onClick={() => setShowBioMass(false)}>
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  if (chatbot){
        return (
      <div>
        <chatbot />
        <button className="back-button" onClick={() => setchatbot(false)}>
          ← Back to Dashboard
        </button>
      </div>
    );

  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1 className="logo-text">{t.logoText}</h1>
        </div>

        <nav className="header-nav">
          <button className="nav-btn" title={t.navHome} onClick={() => scrollToSection('hero')}>
            <FaHome /> {t.navHome}
          </button>
          
          <button className="nav-btn" title={t.navFeatures} onClick={() => scrollToSection('features')}>
            <FaGlobeAsia /> {t.navFeatures}
          </button>
          
          <button 
          onClick={() => setchatbot(true)}
          className="nav-btn" title={t.navChatbot}>
            <FaComments /> {t.navChatbot}
          </button>

          <button 
            onClick={() => setNotifications(true)}
            className="nav-btn alert-btn"
            title={t.navAlerts}
          >
            ⚠ {t.navAlerts}
          </button>

          {/* Language Toggle Button */}
          <button 
            onClick={toggleLanguage}
            className="nav-btn language-toggle"
            title={language === 'தமிழ்' ? 'Switch to English' : 'தமிழுக்கு மாற்று'}
          >
            🌐 {language === 'தமிழ்' ? 'English' : 'தமிழ்'}
          </button>
          
          <div className="profile-section">
            <button 
              className="profile-btn" 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            >
              <FaUserCircle className="profile-icon" />
              <span>{t.navProfile}</span>
              <FaChevronDown className={`dropdown-arrow ${showProfileDropdown ? 'open' : ''}`} />
            </button>
            
            {showProfileDropdown && (
              <div className="profile-dropdown">
                <div className="profile-info">
                  <div className="profile-detail">
                    <strong>{t.profileName}</strong> {farmerinfo.name}
                  </div>
                  <div className="profile-detail">
                    <strong>{t.profileLocation}</strong> {farmerinfo.location || t.notSpecified}
                  </div>
                  <div className="profile-detail">
                    <strong>{t.profileCrops}</strong> {farmerinfo.crops || t.notSpecified}
                  </div>
                  <div className="profile-detail">
                    <strong>{t.profileLandSize}</strong> {farmerinfo.landSize || t.notSpecified}
                  </div>
                </div>
                <button className="dropdown-logout" onClick={onLogout}>
                  <FaSignOutAlt /> {t.profileLogout}
                </button>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Notification Alert */}
      {notifications && (
        <div className="notification-alert">
          <div className="alert-content">
            {t.alertMessage}
            <button 
              onClick={() => setNotifications(false)} 
              className="alert-close-btn"
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Hero Section with Video Background */}
      <section id="hero" className="hero-section">
        <video autoPlay loop muted className="hero-video">
          <source src={dashvid} type="video/mp4" />
        </video>
        <div className="hero-overlay">
          <div className="hero-content">
            <h1 className="hero-title fade-in">{t.heroTitle}</h1>
            <p className="hero-tagline fade-in-delay-1">{t.heroTagline}</p>
            <p className="hero-subline fade-in-delay-2">{t.heroSubline}</p>
            <p className="hero-tamil fade-in-delay-3">{t.heroTamil}</p>
            <div className="hero-buttons fade-in-delay-4">
              <button className="hero-btn primary-btn" onClick={() => scrollToSection('features')}>
                {t.heroExplore}
              </button>
              <button className="hero-btn secondary-btn" onClick={() => scrollToSection('about')}>
                {t.heroKnowMore}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Dashboard Grid - Features */}
      <main id="features" className="dashboard-main">
        <h2 className="section-title">{t.featuresTitle}</h2>
        <div className="dashboard-grid">
          
          {/* Soil Health Analysis */}
          <div className="dashboard-card fade-in" onClick={() => setShowSoil(true)}>
            <div className="card-icon soil-icon">
              <FaSeedling />
            </div>
            <h3 className="card-title">{t.soilHealthTitle}</h3>
            <p className="card-description">
              {t.soilHealthDesc}
            </p>
          </div>

          {/* Pest Detection */}
          <div className="dashboard-card fade-in" onClick={() => setShowPest(true)}>
            <div className="card-icon pest-icon">
              <FaShieldAlt />
            </div>
            <h3 className="card-title">{t.pestDetectionTitle}</h3>
            <p className="card-description">
              {t.pestDetectionDesc}
            </p>
          </div>

          {/* Market Prices */}
          <div className="dashboard-card fade-in" onClick={() => setShowMarket(true)}>
            <div className="card-icon market-icon">
              <FaChartLine />
            </div>
            <h3 className="card-title">{t.marketPriceTitle}</h3>
            <p className="card-description">
              {t.marketPriceDesc}
            </p>
          </div>

          {/* Farmer Community */}
          <div className="dashboard-card fade-in" onClick={() => setShowCommunity(true)}>
            <div className="card-icon community-icon">
              <FaUserFriends />
            </div>
            <h3 className="card-title">{t.farmerCommunityTitle}</h3>
            <p className="card-description">
              {t.farmerCommunityDesc}
            </p>
          </div>

          {/* Weather Alerts */}
          <div className="dashboard-card fade-in" onClick={() => setShowWeather(true)}>
            <div className="card-icon weather-icon">
              <FaCloudSunRain />
            </div>
            <h3 className="card-title">{t.weatherAlertsTitle}</h3>
            <p className="card-description">
              {t.weatherAlertsDesc}
            </p>
          </div>

          {/* Government Schemes */}
          <div className="dashboard-card fade-in" onClick={() => setShowSchemes(true)}>
            <div className="card-icon schemes-icon">
              <FaLandmark />
            </div>
            <h3 className="card-title">{t.govSchemesTitle}</h3>
            <p className="card-description">
              {t.govSchemesDesc}
            </p>
          </div>

          {/* Market Linkage */}
          <div className="dashboard-card fade-in" onClick={() => setShowMarketLinkage(true)}>
            <div className="card-icon linkage-icon">
              <FaHandshake />
            </div>
            <h3 className="card-title">{t.marketLinkageTitle}</h3>
            <p className="card-description">
              {t.marketLinkageDesc}
            </p>
          </div>

          {/* Storage Management */}
          <div className="dashboard-card fade-in" onClick={() => setShowStorage(true)}>
            <div className="card-icon storage-icon">
              <FaWarehouse />
            </div>
            <h3 className="card-title">{t.storageManagementTitle}</h3>
            <p className="card-description">
              {t.storageManagementDesc}
            </p>
          </div>
          {/* BioMass Estimation */}
          <div className="dashboard-card" onClick={() => setShowBioMass(true)}>
            <div className="card-icon biomass-icon">
              <FaSeedling />
            </div>
            <h3 className="card-title">
              {language === 'English' ? 'BioMass Estimation' : 'உயிர் திரவியம் மதிப்பீடு'}
            </h3>
            <p className="card-description">
              {language === 'English' 
                ? 'Estimate the biomass of your crops' 
                : 'உங்கள் பயிர்களின் உயிர் திரவியத்தை மதிப்பிடுங்கள்'}
            </p>
          </div>


        </div>
      </main>

      {/* About Section */}
      <section id="about" className="about-section">
        <div className="about-content">
          <h2 className="about-title">{t.aboutTitle}</h2>
          <p className="about-text">
            {t.aboutText}
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="dashboard-footer">
        <p>{t.footerText}</p>
      </footer>
    </div>
  );
}

export default Dashboard;