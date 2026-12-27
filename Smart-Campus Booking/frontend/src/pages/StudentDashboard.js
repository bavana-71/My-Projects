import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import QRGenerator from '../components/QRGenerator';
import QRScanner from '../components/QRScanner';
import api from '../services/api';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [activeBooking, setActiveBooking] = useState(null);
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchBookings = async () => {
      try {
        const res = await api.get('/bookings/my');
        setBookings(res.data);
        checkActiveBooking(res.data);
      } catch (err) {
        console.error('Failed to fetch bookings:', err);
      }
    };

    fetchBookings();
    const interval = setInterval(fetchBookings, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const checkActiveBooking = (allBookings) => {
    const now = new Date().getTime();
    const active = allBookings.find(b => {
      const start = new Date(b.startTime).getTime();
      const checkinDeadline = start + 20 * 60 * 1000;
      return now >= start && now < checkinDeadline && b.status === 'confirmed';
    });
    setActiveBooking(active || null);
    if (active) {
      const deadline = new Date(active.startTime).getTime() + 20 * 60 * 1000;
      const remaining = Math.max(0, deadline - now);
      setMinutes(Math.floor(remaining / 60000));
      setSeconds(Math.floor((remaining % 60000) / 1000));
    }
  };

  useEffect(() => {
    if (!activeBooking) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const start = new Date(activeBooking.startTime).getTime();
      const deadline = start + 20 * 60 * 1000;
      const remaining = Math.max(0, deadline - now);
      setMinutes(Math.floor(remaining / 60000));
      setSeconds(Math.floor((remaining % 60000) / 1000));

      if (remaining <= 0) {
        api.delete(`/bookings/${activeBooking._id}/cancel`).catch(console.error);
        setActiveBooking(null);
      }
    };

    const interval = setInterval(updateTimer, 1000);
    updateTimer();
    return () => clearInterval(interval);
  }, [activeBooking]);

  const formatTimer = () => `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const handleQRScan = (result) => {
    try {
      const data = JSON.parse(result);
      api.post('/checkin', { qrData: result }).then(() => {
        alert('Check-in successful!');
        window.location.reload();
      }).catch(() => alert('Check-in failed'));
    } catch {
      alert('Invalid QR');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        {/* Header */}
        <div className="text-center mb-24">
            <div className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-2xl font-bold mb-8 shadow-2xl">
              Welcome Nanbaa
            </div>
          <h1 className="text-5xl lg:text-6xl xl:text-7xl font-black bg-gradient-to-r from-gray-900 via-slate-800 to-gray-900 bg-clip-text text-transparent mb-6 drop-shadow-3xl">
            Campus Hub
          </h1>
          <p className="text-2xl lg:text-3xl text-gray-600 font-medium max-w-3xl mx-auto leading-relaxed">
            Book halls, generate QR codes, and manage check-ins seamlessly
          </p>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 mb-24">
          <Link to="/halls" className="group bg-white/80 backdrop-blur-xl p-12 rounded-4xl shadow-2xl hover:shadow-3xl hover:-translate-y-4 transition-all duration-700 border border-white/50 hover:border-indigo-200 cursor-pointer">
            <div className="text-7xl mb-8 opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">🏛️</div>
            <h2 className="text-4xl font-black text-gray-900 mb-6 group-hover:text-indigo-600 transition-colors">
              Book Hall
            </h2>
            <p className="text-xl text-gray-600 mb-12 leading-relaxed">
              Browse campus halls and reserve your slot instantly
            </p>
            <div className="text-indigo-600 font-bold text-2xl flex items-center group-hover:translate-x-4 transition-all">
              Get Started <svg className="ml-3 w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </div>
          </Link>

          <div className="bg-white/80 backdrop-blur-xl p-12 rounded-4xl shadow-2xl hover:shadow-3xl hover:-translate-y-4 transition-all duration-700 border border-white/50 cursor-pointer group">
            <div className="text-7xl mb-8 opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">📱</div>
            <h2 className="text-4xl font-black text-gray-900 mb-6 group-hover:text-emerald-600 transition-colors">
              QR Generator
            </h2>
            <QRGenerator bookingId={activeBooking?._id} />

          </div>

          <div className="bg-white/80 backdrop-blur-xl p-12 rounded-4xl shadow-2xl hover:shadow-3xl hover:-translate-y-4 transition-all duration-700 border border-white/50 cursor-pointer group">
            <div className="text-7xl mb-8 opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">🔍</div>
            <h2 className="text-4xl font-black text-gray-900 mb-6 group-hover:text-amber-600 transition-colors">
              Check-in Scanner
            </h2>
            <QRScanner onScanSuccess={handleQRScan} />
          </div>
        </div>

        {/* Active Booking Compact */}
        {activeBooking && (
          <div className="mb-20 p-12 rounded-4xl bg-gradient-to-r from-amber-100 via-orange-100 to-red-100 border-4 border-amber-200 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-400/20 to-orange-400/20" />
            <div className="relative">
              <div className="flex items-center gap-8 mb-8">
                <div className="w-20 h-20 bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl flex items-center justify-center shadow-2xl">
                  ⏰
                </div>
                <div>
                  <h3 className="text-4xl font-black text-amber-900 drop-shadow-lg mb-2">
                    Active Booking
                  </h3>
                  <div className="text-6xl font-mono font-black text-amber-600 drop-shadow-2xl">
                    {formatTimer}
                  </div>
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800 mb-12">
                {activeBooking.resourceId.name}
              </p>
              <QRScanner onScanSuccess={handleQRScan} />
            </div>
          </div>
        )}

        {/* Bookings */}
        <div className="bg-white/90 backdrop-blur-xl rounded-4xl shadow-2xl border border-gray-200 p-12">
          <div className="flex items-center justify-between mb-16">
            <h3 className="text-5xl font-black text-gray-900 drop-shadow-2xl">
              Your Bookings ({bookings.length})
            </h3>
            <Link to="/bookings" className="text-indigo-600 hover:text-indigo-700 font-bold text-2xl">
              See All →
            </Link>
          </div>
          {bookings.length === 0 ? (
            <div className="text-center py-32">
              <div className="w-48 h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-4xl flex items-center justify-center mx-auto mb-16 shadow-xl">
                <span className="text-8xl opacity-25">📅</span>
              </div>
              <h4 className="text-4xl font-bold text-gray-600 mb-6">
                No bookings
              </h4>
              <p className="text-2xl text-gray-500 mb-12">
                Create your first booking above
              </p>
              <Link to="/halls" className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-6 px-16 text-2xl rounded-3xl shadow-2xl hover:shadow-3xl hover:-translate-y-2 transition-all duration-300">
                Book Now
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {bookings.slice(0, 12).map((booking) => (
                <div key={booking._id} className="p-8 rounded-3xl bg-gradient-to-b from-white to-slate-50 border border-gray-200 hover:border-indigo-300 hover:shadow-2xl hover:-translate-y-3 transition-all duration-500 hover:bg-gradient-to-b from-indigo-50 to-slate-50">
                  <div className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
                    {booking.resourceId.name}
                  </div>
                  <div className="text-lg text-gray-600 mb-6">
                    {new Date(booking.startTime).toLocaleDateString('en-GB')} <br />
                    {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className={`px-6 py-3 rounded-2xl font-bold text-xl shadow-lg ${
                    booking.status === 'confirmed' ? 'bg-emerald-500 text-white' :
                    booking.status === 'checked-in' ? 'bg-indigo-500 text-white' :
                    'bg-slate-500 text-white'
                  }`}>
                    {booking.status.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

