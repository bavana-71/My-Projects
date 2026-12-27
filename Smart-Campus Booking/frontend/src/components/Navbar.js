import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-md p-4">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link to="/dashboard" className="text-2xl font-bold text-blue-600">Campus Booking</Link>
        {user ? (
          <div className="flex items-center space-x-4">
            <Link to="/checkin" className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1 rounded font-semibold transition ml-4">Check-in</Link>
            <span>{user.email} ({user.role})</span>
            <button onClick={logout} className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600">Logout</button>

          </div>
        ) : (
          <Link to="/login" className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600">Login</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
