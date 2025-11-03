import React, { useState } from 'react';
import LoginPage from './components/loginpage';
import Signup from './components/signuppage';
import Dashboard from './components/dashboard';
import ForgotPassword from './components/forgotpassword';
import BuyerPortal from './components/BuyerPortal';
import './css/app.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignedUp, setIsSignedUp] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [isFarmer, setIsFarmer] = useState(false);
  const [isBuyer, setIsBuyer] = useState(false);
  const [portalSelected, setPortalSelected] = useState(false);

const handlePortalSelection = (portal) => {
  console.log('Portal selected:', portal);
  if (portal === 'farmer') {
    setIsFarmer(true);
    setIsBuyer(false);
  } else {
    setIsBuyer(true);
    setIsFarmer(false);
  }
  setPortalSelected(true);
  console.log('States:', { isFarmer: portal === 'farmer', isBuyer: portal === 'buyer', portalSelected: true });
};

  return (
    <div>
      {/* Buyer Portal */}
      {isBuyer && (
        <div>
          <BuyerPortal />
        </div>
      )}

      {/* Farmer Portal or Portal Selection */}
      {!isBuyer && (
        <div id="app">
          {/* Video only shows when not logged in */}
          {!isLoggedIn && (
            <video autoPlay muted id="bg-video">
              <source src="background.mp4" type="video/mp4" />
            </video>
          )}

          {!isLoggedIn ? (
            <>
              <div id="bigcon">
                {/* Portal Selection - Shows First */}
                {!portalSelected ? (
                  <div id="portal-selection">
                    <h2>Select Your Portal</h2>
                    <div className="portal-buttons">
                      <button 
                        className="portal-btn farmer-btn" 
                        onClick={() => handlePortalSelection('farmer')}
                      >
                        🌾 Farmer Login
                      </button>
                      <button 
                        className="portal-btn buyer-btn" 
                        onClick={() => handlePortalSelection('buyer')}
                      >
                        🛒 Buyer Login
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Login/Signup Flow - Shows After Portal Selection */
                  <>
                    {!isSignedUp ? (
                      <>
                        {!showForgot ? (
                          <LoginPage 
                            onLogin={() => setIsLoggedIn(true)} 
                            onForgotPassword={() => setShowForgot(true)}
                            onSignupClick={() => setIsSignedUp(true)}
                          />
                        ) : (
                          <ForgotPassword onClose={() => setShowForgot(false)} />
                        )}
                      </>
                    ) : (
                      <>
                        <Signup />
                        <p id="signin-text">
                          Already have an account?{' '}
                          <button id="signinmain" onClick={() => setIsSignedUp(false)}>
                            Sign In
                          </button>
                        </p>
                      </>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <Dashboard onLogout={() => {setIsLoggedIn(false);setPortalSelected(false);}} />
          )}
        </div>
      )}
    </div>
  );
}

export default App;