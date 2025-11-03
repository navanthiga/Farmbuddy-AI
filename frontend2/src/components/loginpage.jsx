import React, { useState } from 'react';
import { loginUser, isEmailVerified } from '../firebaseAuth';
import '../css/style.css'

function LoginPage({ onLogin, onForgotPassword, onSignupClick, onBack }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await loginUser(email, password);
      if (!isEmailVerified()) {
        setError('Please verify your email before logging in.');
        return;
      }
      setError('');
      onLogin();
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <div id="loginbody">
      <div className='logcon' id="logincontainer">
        {/* Back button - optional */}
        {onBack && (
          <button 
            onClick={onBack} 
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#2e7d32'
            }}
          >
            ← Back
          </button>
        )}
        
        <h2>Sign in</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <br />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <br />
          
          {/* Forgot Password inside container */}
          <button 
            type="button"
            id="forgotpassword" 
            onClick={onForgotPassword}
          >
            Forgot Password?
          </button>
          
          <button id="loginbutton" type="submit">Sign In</button>
        </form>
        {error && <p id="error-message">{error}</p>}
        
        {/* Sign up text inside container */}
        <p id="signup">
          Don't have an account? 
          <button 
            type="button"
            id="signupmain" 
            onClick={onSignupClick}
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;