const Resource = require('../models/Resource');
const Booking = require('../models/Booking');

// Enhanced NLP-like keyword matching
const parseUserInput = (message) => {
  const lower = message.toLowerCase();
  let eventType = null;
  let capacity = null;
  let date = null;
  let time = null;
  let facilities = [];

  // Event types
  if (lower.includes('seminar') || lower.includes('lecture') || lower.includes('presentation')) eventType = 'seminar';
  else if (lower.includes('meeting') || lower.includes('conference') || lower.includes('discussion')) eventType = 'meeting';
  else if (lower.includes('workshop') || lower.includes('training') || lower.includes('class')) eventType = 'workshop';
  else if (lower.includes('party') || lower.includes('celebration') || lower.includes('event')) eventType = 'party';

  // Capacity
  const capMatch = lower.match(/(\d+)\s*(people|seats|attendees|guests)/);
  if (capMatch) capacity = parseInt(capMatch[1]);

  // Date
  if (lower.includes('tomorrow')) {
    date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(0,0,0,0);
  } else if (lower.includes('today')) {
    date = new Date();
    date.setHours(0,0,0,0);
  } else if (lower.includes('next week')) {
    date = new Date();
    date.setDate(date.getDate() + 7);
    date.setHours(0,0,0,0);
  }

  // Time
  const timeMatch = lower.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (timeMatch) {
    let hour = parseInt(timeMatch[1]);
    const minute = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
    const ampm = timeMatch[3]?.toLowerCase();
    if (ampm === 'pm' && hour !== 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;
    time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  }

  // Facilities
  if (lower.includes('projector') || lower.includes('screen')) facilities.push('Projector');
  if (lower.includes('ac') || lower.includes('air conditioning')) facilities.push('AC');
  if (lower.includes('stage')) facilities.push('Stage');
  if (lower.includes('sound') || lower.includes('audio')) facilities.push('Sound System');
  if (lower.includes('lighting')) facilities.push('Lighting');
  if (lower.includes('wifi') || lower.includes('internet')) facilities.push('WiFi');
  if (lower.includes('whiteboard')) facilities.push('Whiteboard');

  return { eventType, capacity, date, time, facilities: facilities.length > 0 ? facilities : null };
};

const isAvailable = async (resourceId, startTime, endTime) => {
  const conflict = await Booking.findOne({
    resourceId,
    status: { $ne: 'cancelled' },
    $or: [
      { startTime: { $lt: endTime, $gte: startTime } },
      { endTime: { $gt: startTime, $lte: endTime } },
      { $and: [{ startTime: { $lte: startTime } }, { endTime: { $gte: endTime } }] }
    ]
  });
  return !conflict;
};

exports.suggestHalls = async (req, res) => {
  try {
    const { message, eventType, capacity, date, time, facilities } = req.query;

    let parsed = {};
    if (message) {
      parsed = parseUserInput(message);
    }

    // Override with explicit parameters
    const query = { type: 'hall' };
    if (parsed.capacity || capacity) {
      query.capacity = { $gte: parsed.capacity || capacity };
    }

    // Filter by facilities if specified
    const facilityFilter = facilities ? JSON.parse(facilities) : parsed.facilities;
    if (facilityFilter && facilityFilter.length > 0) {
      query.features = { $in: facilityFilter };
    }

    const halls = await Resource.find(query);

    // Filter by availability if date provided
    let availableHalls = halls;
    if (parsed.date || date) {
      const checkDate = parsed.date || new Date(date);
      const checkTime = time || parsed.time || '09:00'; // Default to 9 AM
      const startTime = new Date(`${checkDate.toISOString().split('T')[0]}T${checkTime}:00`);
      const endTime = new Date(startTime.getTime() + 60*60*1000); // 1 hour default

      availableHalls = [];
      for (const hall of halls) {
        const avail = await isAvailable(hall._id, startTime, endTime);
        if (avail) {
          availableHalls.push(hall);
        }
      }
    }

    // Rank by capacity match
    const targetCap = parsed.capacity || capacity || 0;
    availableHalls.sort((a, b) => {
      return Math.abs(a.capacity - targetCap) - Math.abs(b.capacity - targetCap);
    });

    // Format response
    const suggestions = availableHalls.slice(0, 5).map(hall => ({
      id: hall._id,
      name: hall.name,
      capacity: hall.capacity,
      features: hall.features,
      description: hall.description,
      imageUrl: hall.imageUrl,
      status: 'Available'
    }));

    res.json({ suggestions, parsed });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};