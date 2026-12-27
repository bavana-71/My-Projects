
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Halls = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedHall, setExpandedHall] = useState(null);
  const [selectedHallForBooking, setSelectedHallForBooking] = useState(null);

  const { user } = useAuth();

  const fetchHalls = async () => {
    try {
      const res = await api.get('/admin/resources?type=hall');
      setHalls(res.data || []);
    } catch (err) {
      console.error('Failed to fetch halls:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHalls();
  }, [user]);

  useEffect(() => {
    if (location.state?.selectedHall && halls.length > 0) {
      const hall = halls.find(h => h._id === location.state.selectedHall);
      if (hall) setSelectedHallForBooking(hall);
    }
  }, [location.state, halls]);

  const handleBook = (hall) => {
    if (!user) {
      alert('Please login to book');
      return;
    }
    setSelectedHallForBooking(hall);
  };

  const handleBookingSuccess = (successData) => {
    setSelectedHallForBooking(null);
    navigate('/booking-success', { state: successData });
    fetchHalls();
  };

  const hasBookings = (hall) =>
    hall.bookings?.some(b => b.status !== 'cancelled') || hall.isBooked;

  const filteredHalls = halls.filter(hall => {
    const matchesSearch = hall.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === 'all' ||
      (filter === 'available' && !hasBookings(hall)) ||
      (filter === 'occupied' && hasBookings(hall));

    return matchesSearch && matchesFilter;
  });

  const formatTime = (value) => {
    if (!value) return '';
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Loading halls...</div>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Book a Hall
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose from our modern halls for your events and lectures.
            </p>
          </div>

          {/* Search and filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8 max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Search halls..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="flex gap-2">
              {[
                ['all', 'All'],
                ['available', 'No Bookings'],
                ['occupied', 'Has Bookings']
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
                    filter === value
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Hall cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredHalls.map((hall) => {
              const bookings = (hall.bookings || []).filter(
                b => b.status !== 'cancelled'
              );

              const isExpanded = expandedHall === hall._id;
              const hasActiveBookings = bookings.length > 0 || hall.isBooked;

              return (
                <div
                  key={hall._id}
                  className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Original hall photo */}
                  <div className="h-48 overflow-hidden bg-gray-200">
                    {hall.imageUrl ? (
                      <img
                        src={hall.imageUrl}
                        alt={hall.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center text-gray-400">
                        Image unavailable
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {hall.name}
                    </h3>

                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {hall.description}
                    </p>

                    {hall.capacity && (
                      <p className="text-sm text-gray-500 mb-4">
                        <span className="font-semibold">Capacity:</span>{' '}
                        {hall.capacity} people
                      </p>
                    )}

                    {/* Availability indicator */}
                    <div className="mb-4">
                      {hasActiveBookings ? (
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          <span className="text-sm font-medium text-amber-700">
                            Some time slots booked
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span>
                          <span className="text-sm font-medium text-green-700">
                            No bookings yet
                          </span>
                        </div>
                      )}
                    </div>

                    {/* More details */}
                    <button
                      onClick={() =>
                        setExpandedHall(isExpanded ? null : hall._id)
                      }
                      className="w-full flex items-center justify-between py-3 border-t border-gray-100 text-blue-600 font-semibold text-sm hover:text-blue-800"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'More Details'}</span>
                      <span>{isExpanded ? '▲' : '▼'}</span>
                    </button>

                    {isExpanded && (
                      <div className="bg-gray-50 rounded-xl p-4 mb-4">
                        <h4 className="font-bold text-gray-800 mb-3">
                          Booking Schedule
                        </h4>

                        {bookings.length > 0 ? (
                          <div className="space-y-2">
                            {bookings.map((booking, index) => (
                              <div
                                key={booking._id || index}
                                className="flex gap-2 items-start bg-red-50 border border-red-100 rounded-lg p-3"
                              >
                                <span className="w-2 h-2 mt-1.5 rounded-full bg-red-500 flex-shrink-0"></span>
                                <div>
                                  <p className="text-xs font-semibold text-red-700">
                                    Booked
                                  </p>
                                  <p className="text-xs text-red-600">
                                    {formatTime(booking.startTime)}
                                  </p>
                                  <p className="text-xs text-red-600">
                                    to {formatTime(booking.endTime)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-green-700 bg-green-50 rounded-lg p-3">
                            No booking schedule available. This hall has no
                            listed bookings.
                          </p>
                        )}

                        <p className="text-xs text-gray-500 mt-3">
                          Select your preferred date and time to check
                          availability.
                        </p>
                      </div>
                    )}

                    {/* Always enabled: actual time conflict is checked on booking */}
                    <button
                      onClick={() => handleBook(hall)}
                      className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                    >
                      Book Now →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredHalls.length === 0 && (
            <div className="text-center py-20">
              <p className="text-xl text-gray-500">
                No halls found matching your search.
              </p>
            </div>
          )}

          {/* Availability legend */}
          <div className="flex flex-wrap justify-center gap-6 mt-10 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              Available
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              Booked
            </span>
          </div>
        </div>
      </div>

      {selectedHallForBooking && (
        <BookingModal
          hall={selectedHallForBooking}
          onClose={() => setSelectedHallForBooking(null)}
          onBookingSuccess={handleBookingSuccess}
        />
      )}
    </>
  );
};

export default Halls;
