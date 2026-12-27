import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import api from '../services/api';

const BookingCalendar = () => {
  const [events, setEvents] = useState([]);
  const [type, setType] = useState('room');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadSlots();
  }, [type, date]);

  const loadSlots = async () => {
    try {
      const res = await api.get(`/bookings/available/${type}/${date}`);
      const calendarEvents = res.data.slots.map(slot => ({
        title: slot.available ? 'Available' : 'Booked',
        start: slot.start,
        end: slot.end,
        backgroundColor: slot.available ? 'green' : 'red',
        editable: false
      }));
      setEvents(calendarEvents);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-xl font-bold mb-4">Booking Calendar</h3>
      <div className="flex gap-4 mb-4">
        <select value={type} onChange={e => setType(e.target.value)} className="p-2 border rounded">
          <option value="lab">Lab</option>
          <option value="room">Room</option>
          <option value="hall">Hall</option>
        </select>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="p-2 border rounded" />
        <button onClick={loadSlots} className="bg-blue-500 text-white px-4 py-2 rounded">Load</button>
      </div>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        events={events}
        height="500"
        slotMinTime="09:00:00"
        slotMaxTime="18:00:00"
      />
    </div>
  );
};

export default BookingCalendar;
