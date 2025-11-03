import React, { useState } from 'react';
import { sendResetPasswordEmail } from '../firebaseAuth';
import '../css/style.css'

function ForgotPassword({ onClose }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await sendResetPasswordEmail(email);
      setMessage('Password reset email sent! Check your inbox.');
      setError('');
    } catch (err) {
      setError(err.message);
      setMessage('');
    }
  };

  return (
    <div id="forgotbody">
      <div className="forgotcon" id ="forgotcontainer">
        <h3>Forgot Password</h3>
        <form onSubmit={handleReset}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <br />
          <button id="resetpasswordbutton" type="submit">Send Reset Link</button>
        </form>
        <button id ="resetclose" onClick={onClose} >Close</button>
        {message && <p id="sucess-message">{message}</p>}
        {error && <p id="error-message">{error}</p>}
      </div>
    </div>
  );
}

export default ForgotPassword;
