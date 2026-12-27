const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['lab', 'room', 'hall'], required: true },
  capacity: { type: Number, required: true },
  description: { type: String },
  imageUrl: { type: String },
  features: [{ type: String }], // e.g., ['AC', 'Projector', 'Stage', 'Sound System']
  isBooked: { type: Boolean, default: false },
  bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }] 
}, { timestamps: true });

module.exports = mongoose.model('Resource', resourceSchema);
