import React from 'react';
import Navbar from '../components/Navbar';

const FacultyDashboard = () => {
  return (
    <>
      <Navbar />
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-6">Faculty Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">My Bookings</h3>
            <p>Faculty bookings</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">Book Resources</h3>
            <p>Priority booking</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">Notifications</h3>
            <p>Alerts</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default FacultyDashboard;
