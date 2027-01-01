
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const accounts = {
  student: {
    email: 'student@campus.com',
    password: 'student$@!13'
  },
  faculty: {
    email: 'faculty@campus.com',
    password: 'faculty$@!13'
  },
  admin: {
    email: 'admin@campus.com',
    password: 'admin$@!13'
  }
};

const Login = () => {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState(accounts.student.email);
  const [password, setPassword] = useState(accounts.student.password);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    setRole(selectedRole);
    setEmail(accounts[selectedRole].email);
    setPassword(accounts[selectedRole].password);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password, role);
      navigate('/dashboard');
    } catch (err) {
      setError(
        err?.response?.data?.msg ||
        'Login failed. Please check your credentials.'
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 p-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md"
      >
        <h2 className="text-3xl font-bold text-center mb-2">
          Login
        </h2>

        <p className="text-center text-gray-500 mb-7">
          Smart Campus Booking System
        </p>

        <label className="block font-medium mb-2">Select Role</label>
        <select
          value={role}
          onChange={handleRoleChange}
          className="w-full p-3 border rounded-lg mb-4"
        >
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
          <option value="admin">Admin</option>
        </select>

        <label className="block font-medium mb-2">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full p-3 border rounded-lg mb-4"
          required
        />

        <label className="block font-medium mb-2">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full p-3 border rounded-lg mb-5"
          required
        />

        {error && (
          <p className="text-red-500 text-sm mb-3">{error}</p>
        )}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700"
        >
          Login to Dashboard
        </button>
      </form>
    </div>
  );
};

export default Login;
