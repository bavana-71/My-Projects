const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { type: String, enum: ['confirmed', 'checked-in', 'cancelled'], default: 'confirmed' },
  qrData: { type: String }, // JSON {bookingId, userId, hallId, startTime, expiryTime}
  checkInTime: { type: Date },
  expiryTime: { type: Date }
}, { timestamps: true });

// Index for queries
bookingSchema.index({ resourceId: 1, startTime: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
