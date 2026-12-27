import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import QRGenerator from '../components/QRGenerator';
import api from '../services/api';

const BookingSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};
  const { hall, bookingTime, selectedDate, startTime, endTime, bookingId } = state;

  console.log('BookingSuccess state:', state); // DEBUG

  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [slotStartDate, setSlotStartDate] = useState(null);
  const [bookedAtStr, setBookedAtStr] = useState('');
  const [status, setStatus] = useState('pending');
  const [showTimer, setShowTimer] = useState(false);

  useEffect(() => {
    if (!hall || !bookingId || !bookingTime || !startTime || !selectedDate) {
      console.log('Missing state, redirect');
      navigate('/dashboard', { replace: true });
      return;
    }

    // Parse slot start
    const [h, m] = startTime.split(':');
    const slotStart = new Date(selectedDate);
    slotStart.setHours(parseInt(h), parseInt(m), 0, 0);
    setSlotStartDate(slotStart);

    // Booked at time
    const bookingStart = new Date(bookingTime);
    const timeStr = bookingStart.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
    setBookedAtStr(`Booked at ${timeStr}`);

    // Check if slot active
    if (Date.now() >= slotStart.getTime()) {
      setShowTimer(true);
    }
  }, [hall, bookingId, bookingTime, startTime, selectedDate, navigate]);

  useEffect(() => {
    if (!slotStartDate || !showTimer) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const slotStart = slotStartDate.getTime();
      const checkinDeadline = slotStart + 20 * 60 * 1000;

      if (now < checkinDeadline) {
        const remaining = checkinDeadline - now;
        setMinutes(Math.floor(remaining / 60000));
        setSeconds(Math.floor((remaining % 60000) / 1000));
      } else {
        setStatus('expired');
        api.delete(`/bookings/${bookingId}/cancel`).catch(console.error);
      }
    };

    const interval = setInterval(updateTimer, 1000);
    updateTimer();

    return () => clearInterval(interval);
  }, [slotStartDate, showTimer, bookingId]);

  const formatTimer = () => `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  if (status === 'checked-in') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100">
        <Navbar />
        <div className="max-w-4xl mx-auto px-6 py-20">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-16 text-center border border-white/50">
            <div className="w-24 h-24 mx-auto mb-8 bg-emerald-500 rounded-full flex items-center justify-center animate-bounce">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Check-in Complete!</h1>
            <p className="text-xl text-gray-700 mb-12">Hall {hall?.name} is ready for use.</p>
            <div className="space-y-4">
              <button onClick={() => navigate('/dashboard')} className="w-full max-w-md mx-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-2xl transition duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
                Go to Dashboard
              </button>
              <button onClick={() => navigate('/halls')} className="w-full max-w-md mx-auto bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 px-8 rounded-2xl transition duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
                Book Another Hall
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-orange-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-20">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-16 text-center border border-white/50">
            <div className="w-24 h-24 mx-auto mb-8 bg-rose-500 rounded-full flex items-center justify-center animate-pulse">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Booking Expired</h1>
            <p className="text-xl text-gray-700 mb-12">Please book again.</p>
            <button onClick={() => navigate('/halls')} className="w-full max-w-md mx-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-2xl transition duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
              New Booking
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 bg-cover bg-center bg-no-repeat bg-fixed flex flex-col items-center justify-center px-4 py-12 min-h-screen"
      style={{ 
        backgroundImage: "url('https://instasize.com/i/0107a90fa125efa66408863aeca52bd7054849c3f3584a116ed34f2efc8d6163')",
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="absolute inset-0 bg-black/70 z-0" />
      <Navbar />
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 max-w-4xl w-full mx-auto p-8 md:p-12 lg:p-16 max-h-[90vh] overflow-y-auto relative z-10">
        {/* Hall Name */}
        <div className="text-center mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 drop-shadow-2xl mb-2">
            {hall?.name}
          </h1>
          <p className="text-2xl font-semibold text-gray-800 drop-shadow-lg">
            {bookedAtStr} • Slot: {startTime} - {endTime}
          </p>
        </div>

        {/* Secured Label */}
        <div className="text-center mb-8 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
          <span className="inline-flex px-8 py-3 rounded-full bg-gradient-to-r from-yellow-400/90 to-amber-400/90 border-4 border-yellow-400 text-yellow-900 font-black text-2xl md:text-3xl backdrop-blur-xl shadow-2xl">
            You secured it 🎉
          </span>
        </div>

        {/* Main Message */}
        <div className="text-center mb-12 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-light text-gray-900 leading-tight drop-shadow-2xl mb-4">
            Booked successfully — this space is now yours… 
          </h2>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent drop-shadow-2xl">
            make it meaningful ✨
          </h2>
        </div>

        {/* Pending Check-in or Timer */}
        <div className="text-center mb-12 animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
          {showTimer ? (
            <p className="text-xl md:text-2xl text-gray-800 font-semibold drop-shadow-xl mb-4">
              Slot active! Check-in using QR Scanner on Dashboard
            </p>
          ) : (
            <p className="text-xl md:text-2xl text-gray-800 font-semibold drop-shadow-xl mb-4">
              Slot starts at {startTime}. Check-in window opens then.
            </p>
          )}
        </div>


        {showTimer && (
          <div className="text-center mb-16 animate-fadeInUp" style={{ animationDelay: '0.5s' }}>
            <div className="inline-block p-12 md:p-16 rounded-3xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border-8 border-emerald-400/80 backdrop-blur-2xl shadow-2xl mx-auto mb-6">
              <div className="text-6xl md:text-7xl lg:text-8xl font-mono font-black text-emerald-600 mb-6 drop-shadow-2xl tracking-widest animate-pulse">
                {formatTimer()} ⏳
              </div>
              <p className="text-2xl md:text-3xl font-bold text-gray-900 drop-shadow-2xl">
                Check-in Window Open
              </p>
            </div>
          </div>
        )}

        {/* QR Code */}
        <div className="max-w-md mx-auto mb-12 text-center animate-fadeInUp" style={{ animationDelay: '0.6s' }}>
          <QRGenerator bookingId={bookingId} />
        </div>

        {/* Buttons */}

        <div className="flex flex-col lg:flex-row gap-6 justify-center animate-fadeInUp" style={{ animationDelay: '0.7s' }}>
          <button 
            onClick={async () => {
              try {
                await api.delete(`/bookings/${bookingId}/cancel`);
                navigate('/halls');
              } catch (err) {
                console.error('Cancel error:', err);
              }
            }}
            className="flex-1 max-w-md bg-red-500 hover:bg-red-600 text-white font-bold py-5 px-10 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 text-xl font-black tracking-wide"
          >
            Cancel Booking
          </button>
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex-1 max-w-md bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-600 hover:from-indigo-600 hover:via-purple-700 hover:to-indigo-700 text-white font-bold py-5 px-10 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 text-xl font-black tracking-wide"
          >
            Dashboard → Confirmed
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease forwards;
        }
        body {
          -webkit-text-size-adjust: 100%;
        }
      `}</style>
    </div>
  );
};

export default BookingSuccess;

