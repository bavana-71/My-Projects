
const Booking = require('../models/Booking');
const Resource = require('../models/Resource');
const QRCode = require('qrcode');

// Helper: Create the start and end of a day in Indian Standard Time.
const getDayRange = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Invalid date format. Use YYYY-MM-DD');
  }

  const start = new Date(`${date}T00:00:00+05:30`);

  if (Number.isNaN(start.getTime())) {
    throw new Error('Invalid date');
  }

  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return { start, end };
};

// Helper: Generate hourly availability from 9 AM to 6 PM.
const generateSlots = (dayStart, bookings) => {
  const slots = [];

  for (let hour = 9; hour < 18; hour++) {
    const slotStart = new Date(
      dayStart.getTime() + hour * 60 * 60 * 1000
    );

    const slotEnd = new Date(
      slotStart.getTime() + 60 * 60 * 1000
    );

    const isBooked = bookings.some(booking =>
      booking.startTime < slotEnd &&
      booking.endTime > slotStart
    );

    slots.push({
      start: slotStart,
      end: slotEnd,
      available: !isBooked
    });
  }

  return slots;
};

// GET: Availability for all resources of a particular type.
exports.getAvailableSlots = async (req, res) => {
  try {
    const { type, date } = req.params;
    const { start, end } = getDayRange(date);

    const resources = await Resource.find({ type });
    const resourceIds = resources.map(resource => resource._id);

    const bookings = await Booking.find({
      resourceId: { $in: resourceIds },
      startTime: { $lt: end },
      endTime: { $gt: start },
      status: { $ne: 'cancelled' }
    });

    const slots = generateSlots(start, bookings);

    res.json({
      slots,
      resources
    });

  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

// GET: Availability for one specific hall/resource.
exports.getResourceAvailableSlots = async (req, res) => {
  try {
    const { resourceId, date } = req.params;
    const { start, end } = getDayRange(date);

    const resource = await Resource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({
        msg: 'Hall not found'
      });
    }

    const bookings = await Booking.find({
      resourceId,
      startTime: { $lt: end },
      endTime: { $gt: start },
      status: { $ne: 'cancelled' }
    }).sort({ startTime: 1 });

    const slots = generateSlots(start, bookings);

    res.json({
      resource,
      slots,
      bookings
    });

  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

// GET: Suggest less-used booking hours.
exports.getSuggestions = async (req, res) => {
  try {
    const { type, date } = req.query;

    const weekAgo = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    );

    const resources = await Resource.find({ type }).select('_id');

    const bookings = await Booking.find({
      resourceId: { $in: resources.map(r => r._id) },
      startTime: { $gte: weekAgo },
      status: { $ne: 'cancelled' }
    });

    const usage = {};

    bookings.forEach(booking => {
      const hour = booking.startTime.getHours();
      usage[hour] = (usage[hour] || 0) + 1;
    });

    const suggestions = Object.keys(usage)
      .sort((a, b) => usage[a] - usage[b])
      .slice(0, 3)
      .map(hour => `${date} ${hour.padStart(2, '0')}:00`);

    res.json({ suggestions });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// POST: Create a booking.
exports.createBooking = async (req, res) => {
  try {
    const { resourceId, startTime, endTime } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({
        msg: 'Please login to book'
      });
    }

    if (!resourceId || !startTime || !endTime) {
      return res.status(400).json({
        msg: 'Resource, start time and end time are required'
      });
    }

    const newStart = new Date(startTime);
    const newEnd = new Date(endTime);

    if (
      Number.isNaN(newStart.getTime()) ||
      Number.isNaN(newEnd.getTime()) ||
      newStart >= newEnd
    ) {
      return res.status(400).json({
        msg: 'Invalid booking time'
      });
    }

    // Booking hours: 9 AM to 6 PM IST.
    const startHour = newStart.getUTCHours() * 60 +
      newStart.getUTCMinutes();

    const endHour = newEnd.getUTCHours() * 60 +
      newEnd.getUTCMinutes();

    // Convert UTC to IST for working-hour validation.
    const istStart = (startHour + 330) % 1440;
    const istEnd = (endHour + 330) % 1440;

    if (
      istStart < 540 ||
      istEnd > 1080 ||
      istEnd <= istStart ||
      newStart.toDateString() !== newEnd.toDateString()
    ) {
      return res.status(400).json({
        msg: 'Bookings must be between 9 AM and 6 PM on the same day'
      });
    }

    const resource = await Resource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({
        msg: 'Hall not found'
      });
    }

    // Reject only overlapping bookings for the same resource.
    const conflict = await Booking.findOne({
      resourceId,
      status: { $ne: 'cancelled' },
      startTime: { $lt: newEnd },
      endTime: { $gt: newStart }
    });

    if (conflict) {
      return res.status(409).json({
        msg: 'This hall is already booked during the selected time',
        altSuggestions: []
      });
    }

    const booking = new Booking({
      userId: req.user._id,
      resourceId,
      startTime: newStart,
      endTime: newEnd
    });

    // Generate QR code.
    const qrPayload = {
      bookingId: booking._id,
      userId: req.user._id.toString(),
      hallId: resourceId,
      startTime: newStart.toISOString(),
      expiryTime: new Date(
        newStart.getTime() + 20 * 60 * 1000
      ).toISOString()
    };

    const qrData = JSON.stringify(qrPayload);

    booking.qrData = qrData;
    booking.expiryTime = qrPayload.expiryTime;

    await booking.save();

    const qrUrl = await QRCode.toDataURL(qrData);

    res.status(201).json({
      msg: 'Booking successful',
      booking,
      qrUrl
    });

  } catch (err) {
    console.error('Create booking error:', err);

    res.status(500).json({
      msg: err.message || 'Booking failed'
    });
  }
};

// GET: Logged-in user's bookings.
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.user._id
    })
      .populate('resourceId')
      .sort({ startTime: -1 });

    res.json(bookings);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// DELETE: Expire a booking.
exports.expireBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);

    if (!booking || booking.status !== 'confirmed') {
      return res.status(404).json({
        msg: 'Booking not found'
      });
    }

    await Booking.findByIdAndDelete(id);

    res.json({
      msg: 'Booking expired successfully'
    });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// DELETE: Cancel a user's booking.
exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);

    if (
      !booking ||
      booking.status !== 'confirmed' ||
      booking.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(404).json({
        msg: 'Booking not found or not authorized'
      });
    }

    await Booking.findByIdAndDelete(id);

    res.json({
      msg: 'Booking cancelled successfully'
    });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
