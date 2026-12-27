const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const QRCode = require('qrcode');
const { io } = require('../server'); // Export from server

exports.checkIn = async (req, res) => {
  try {
    const { qrData } = req.body;
    const parsed = JSON.parse(qrData);
    const now = new Date();

    // Fetch booking
    const booking = await Booking.findById(parsed.bookingId).populate('resourceId userId');
    if (!booking) {
      return res.status(400).json({ msg: 'Invalid QR Code' });
    }

    // Security checks
    if (booking.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ msg: 'Unauthorized Access' });
    }
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ msg: 'Already Checked-In' });
    }
    if (booking.checkInTime) {
      return res.status(400).json({ msg: 'QR Code already used' });
    }
    if (now > new Date(parsed.expiryTime)) {
      return res.status(400).json({ msg: 'QR Code Expired' });
    }
    if (now > new Date(booking.startTime)) {
      return res.status(400).json({ msg: 'Check-in window closed' });
    }
    if (booking.resourceId._id.toString() !== parsed.hallId) {
      return res.status(400).json({ msg: 'Invalid Hall' });
    }

    // Success
    booking.checkInTime = now;
    booking.status = 'checked-in';
    await booking.save();

    // Mark resource occupied
    booking.resourceId.isBooked = true;
    await booking.resourceId.save();

    // Notification
    const notif = new Notification({ userId: booking.userId, message: 'Checked in successfully', type: 'confirmation' });
    await notif.save();

    // Socket emit
    io.to(booking.userId.toString()).emit('notification', notif);

    res.json({ msg: 'Check-in Successful', booking: {
      hallName: booking.resourceId.name,
      time: booking.startTime,
      user: booking.userId.email
    }});
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getQR = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const booking = await Booking.findById(bookingId);
    if (!booking || booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ msg: 'Not authorized' });
    }
    const qrUrl = await QRCode.toDataURL(JSON.stringify({ bookingId }));
    res.json({ qrUrl });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
