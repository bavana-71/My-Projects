import React, { useState, useEffect } from 'react';
import api from '../services/api';

const extractImageFromUrl = async (pageUrl) => {
  try {
    // For instasize.com, try to extract og:image
    if (pageUrl.includes('instasize.com')) {
      // Try direct image conversion first
      const imageUrl = pageUrl.replace('instasize.com/p/', 'instasize.com/i/');
      return imageUrl;
    }
    return pageUrl;
  } catch (error) {
    console.error('Error extracting image:', error);
    return pageUrl;
  }
};

const BookingModal = ({ hall, onClose, onBookingSuccess }) => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [showQR, setShowQR] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookedAt, setBookedAt] = useState(null);
  const [bookingTimestamp, setBookingTimestamp] = useState('');
const successBgUrl = 'https://instasize.com/p/0107a90fa125efa66408863aeca52bd7054849c3f3584a116ed34f2efc8d6163';

  const formatBookedTime = (date) => {
    if (!date) return '';
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    const dateStr = date.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
    return `Booked at ${time}, ${dateStr}`;
  };

  // Fetch available slots when date changes
  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const res = await api.get(`/bookings/available/hall/${selectedDate}`);
        setAvailableSlots(res.data.slots || []);
      } catch (err) {
        console.error('Failed to fetch slots:', err);
        setAvailableSlots(generateDefaultSlots());
      }
    };
    fetchSlots();
  }, [selectedDate]);

  const generateDefaultSlots = () => {
    const slots = [];
    for (let h = 9; h < 18; h++) {
      slots.push({
        start: `${h.toString().padStart(2, '0')}:00`,
        end: `${(h + 1).toString().padStart(2, '0')}:00`,
        available: true
      });
    }
    return slots;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate times
      if (startTime >= endTime) {
        throw new Error('End time must be after start time');
      }

      // Create datetime objects
      const [startHour, startMin] = startTime.split(':');
      const [endHour, endMin] = endTime.split(':');

      const startDateTime = new Date(selectedDate);
      startDateTime.setHours(parseInt(startHour), parseInt(startMin), 0, 0);

      const endDateTime = new Date(selectedDate);
      endDateTime.setHours(parseInt(endHour), parseInt(endMin), 0, 0);

      // Call booking API
      const res = await api.post('/bookings/book', {
        resourceId: hall._id,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString()
      });

      console.log('Booking response:', res.data); // DEBUG

      const bookingId = res.data.booking ? res.data.booking._id : res.data._id;

      if (res.data.qrUrl) {
        setQrUrl(res.data.qrUrl);
        setShowQR(true);
      }

      const bookingTime = new Date();

      onBookingSuccess({
        hall,
        bookingTime: bookingTime.toISOString(),
        selectedDate,
        startTime,
        endTime,
        bookingId
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.msg || err.message || 'Booking failed. Please try again.');
      console.error('Booking error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get min date (today)
  const today = new Date().toISOString().split('T')[0];

  if (bookingSuccess) {
    return (
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.25),_rgba(37,99,235,0.15))] flex items-center justify-center z-50 p-6">
        <style>{`
          @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes popScale { 0% { transform: scale(0.5); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
          @keyframes glow { 0% { box-shadow: 0 0 0 rgba(16,185,129,0.5); } 100% { box-shadow: 0 0 24px rgba(16,185,129,0.65); } }
          @keyframes sparkle { 0% { transform: scale(0) rotate(0deg); opacity: 1; } 100% { transform: scale(1) rotate(180deg); opacity: 0; } }
          @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        `}</style>
        <div className="relative w-full max-w-3xl mx-auto rounded-3xl shadow-2xl overflow-hidden border border-white/20 backdrop-blur-sm animate__animated" style={{ animation: 'fadeInUp 0.6s ease forwards' }}>
          <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${successBgUrl})` }} />
          <div className="relative p-10 bg-white/80 backdrop-blur-md">
            <div className="mb-6 text-center">
              <span className="inline-flex px-4 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold text-sm">You secured it 🎉</span>
            </div>

            <div className="mx-auto w-28 h-28 mb-6 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 flex items-center justify-center text-white shadow-lg" style={{ animation: 'popScale 0.7s ease-out, glow 1.2s ease-in-out infinite alternate' }}>
              <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3" style={{ animation: 'fadeInUp 0.8s ease forwards' }}>
              Booked successfully — this space is now yours… make it meaningful ✨
            </h1>
            <p className="text-lg text-slate-600 mb-4" style={{ animation: 'fadeInUp 0.95s ease forwards' }}>
              Your booking is confirmed and ready
            </p>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-center text-emerald-900 font-semibold mb-6" style={{ animation: 'fadeInUp 1.1s ease forwards' }}>
              {bookingTimestamp || formatBookedTime(new Date())}
            </div>

            <div className="text-center mb-8 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-3xl border border-emerald-200 shadow-xl" style={{ animation: 'fadeInUp 1.25s ease forwards' }}>
              <h2 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">{hall.name}</h2>
              <p className="text-lg text-slate-600">Capacity: {hall.capacity} • {hall.description}</p>
              <p className="text-sm text-slate-500 mt-1">{selectedDate} | {startTime} - {endTime}</p>
            </div>

            {showQR && qrUrl && (
              <div className="my-6 flex justify-center" style={{ animation: 'fadeInUp 1.4s ease forwards' }}>
                <img src={qrUrl} alt="QR Code" className="w-36 h-36 rounded-xl border border-slate-200 shadow-lg" />
              </div>
            )}

            <div className="text-center" style={{ animation: 'fadeInUp 1.5s ease forwards' }}>
              <button
                onClick={() => {
                  onBookingSuccess();
                  onClose();
                }}
                className="px-8 py-3 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold shadow-lg hover:scale-105 transform transition-all duration-200"
              >
                Continue
              </button>
            </div>

            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(14,165,233,0.24),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(34,197,94,0.18),_transparent_45%)]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">{hall.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleBooking} className="p-6 space-y-4">
          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Date Picker */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Start Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time
            </label>
            <select
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                // Auto-set end time to 1 hour later
                const [hour] = e.target.value.split(':');
                setEndTime(`${(parseInt(hour) + 1).toString().padStart(2, '0')}:00`);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {Array.from({ length: 9 }, (_, i) => {
                const hour = (i + 9).toString().padStart(2, '0');
                return (
                  <option key={hour} value={`${hour}:00`}>
                    {hour}:00
                  </option>
                );
              })}
            </select>
          </div>

          {/* End Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Time
            </label>
            <select
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {Array.from({ length: 9 }, (_, i) => {
                const hour = (i + 10).toString().padStart(2, '0');
                return (
                  <option key={hour} value={`${hour}:00`}>
                    {hour}:00
                  </option>
                );
              })}
            </select>
          </div>

          {/* Capacity Info */}
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600 mt-1">Duration: {endTime.split(':')[0] - startTime.split(':')[0]} hour(s)</p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium bg-red-50 hover:bg-red-100 border-red-300 text-red-800"
            >
              Cancel Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
