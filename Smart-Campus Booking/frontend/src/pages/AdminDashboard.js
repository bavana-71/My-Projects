import React from 'react';
import Navbar from '../components/Navbar';

const AdminDashboard = () => {
  return (
    <>
      <Navbar />
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-6">Admin Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">Resources Management</h3>
            <p>CRUD resources</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">Analytics</h3>
            <p>Usage graphs</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">All Bookings</h3>
            <p>Overview</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
