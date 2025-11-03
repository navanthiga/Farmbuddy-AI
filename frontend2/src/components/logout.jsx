import React from 'react';
import { logoutUser } from '../firebaseAuth';
import '../css/style.css'

function LogoutButton({ onLogout }) {
  const handleLogout = async () => {
    await logoutUser();
    alert("Sucessfully Logged out")
    onLogout();

  };

  return <button id="signoutbtn" onClick={handleLogout}  >Sign Out</button>;
}

export default LogoutButton;
