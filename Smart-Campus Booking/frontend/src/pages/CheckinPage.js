import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import QRScanner from '../components/QRScanner';

const CheckinPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('scan'); // scan, scanning, success, error
  const [message, setMessage] = useState('');
  const [bookingDetails, setBookingDetails] = useState(null);

  const handleScanSuccess = (result) => {
    setStatus('scanning');
    // API call already in QRScanner, but override for page
    // For now, QRScanner handles API
  };

  const handleScanResult = (type, msg, details) => {
    setStatus(type);
    setMessage(msg);
    setBookingDetails(details);
    setTimeout(() => {
      navigate('/dashboard');
    }, 3000);
  };

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Please login to check-in</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-12">
          <div className="text-center mb-12">
            <div className="w-24 h-24 mx-auto mb-8 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-3xl flex items-center justify-center shadow-2xl">
              <span className="text-4xl">🔍</span>
            </div>
            <h1 className="text-5xl font-black text-gray-900 mb-4 drop-shadow-xl">
              QR Check-in
            </h1>
            <p className="text-2xl text-gray-600">Point your camera at the QR code</p>
          </div>

          <div className="space-y-6">
            {status === 'scan' && (
              <div>
                <QRScanner onScanSuccess={handleScanSuccess} />
              </div>
            )}

            {status === 'scanning' && (
              <div className="text-center p-20">
                <div className="w-24 h-24 border-4 border-emerald-400 border-t-emerald-500 rounded-full animate-spin mx-auto mb-8"></div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Processing...</h2>
                <p className="text-xl text-gray-600">Validating your QR code</p>
              </div>
            )}

            {status === 'success' && bookingDetails && (
              <div className="text-center p-20 bg-emerald-50 rounded-3xl border-8 border-emerald-200">
                <div className="w-28 h-28 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                  <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-4xl font-black text-emerald-800 mb-6 drop-shadow-xl">{message}</h2>
                <div className="bg-white rounded-2xl p-8 shadow-xl mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Details</h3>
                  <p><span className="font-semibold">Hall:</span> {bookingDetails.hallName}</p>
                  <p><span className="font-semibold">Time:</span> {new Date(bookingDetails.time).toLocaleString()}</p>
                  <p><span className="font-semibold">Checked in as:</span> {bookingDetails.user}</p>
                </div>
                <div className="flex gap-4 justify-center">
                  <button onClick={() => navigate('/dashboard')} className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all">
                    Dashboard
                  </button>
                  <button onClick={() => setStatus('scan')} className="px-8 py-4 bg-gray-200 text-gray-900 font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all">
                    Scan Another
                  </button>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="text-center p-20 bg-red-50 rounded-3xl border-8 border-red-200">
                <div className="w-28 h-28 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                  <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-red-800 mb-6 drop-shadow-xl">{message}</h2>
                <div className="flex gap-4 justify-center">
                  <button onClick={() => setStatus('scan')} className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all">
                    Scan Again
                  </button>
                  <button onClick={() => navigate('/dashboard')} className="px-8 py-4 bg-gray-200 text-gray-900 font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all">
                    Back
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-12 text-center text-sm text-gray-500">
            <p>QR expires in 20 minutes from booking time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckinPage;

