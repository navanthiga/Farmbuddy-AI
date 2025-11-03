import React, { use, useState } from 'react';
import { registerUser, sendVerificationEmail } from '../firebaseAuth';
import { addFarmer } from '../services/add_api';


function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [name,setName] = useState('');
  const [phone,setPhone] = useState('');
  const [location,setLocation] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await registerUser(email, password, name, phone);
      const user = userCredential.user.uid;
      await addFarmer({id:user,name:name, phone:phone, location:location});
      await sendVerificationEmail();
      setMessage('Registration successful! Please check your email for verification link.');
      setError('');
    } catch (err) {
      setError(err.message);
      setMessage('');
    }
  };

  return (
    <div id='signbody'>
      <div className='signupcon' id="signupcontainer">
        <h2>Signup</h2>
        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
          <br/>
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            required
          />
          <br/>
          <input
            type="txt"
            placeholder="Location"
            value={location}
            onChange={e => setLocation(e.target.value)}
            required
          />
          <br/>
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
          <button id ="signupbutton" type="submit">Sign Up</button>
        </form>
        {message && <p id="success-message" >{message}</p>}
        {error && <p id="error-message" >{error}</p>}
      </div>
    </div>
  );
}

export default Signup;