const mongoose = require('mongoose');

const availabilitySlotSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  startTime: String, // e.g. "09:00"
  endTime: String,   // e.g. "17:00"
  isAvailable: { type: Boolean, default: true },
});

const doctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    trim: true,
  },
  qualifications: {
    type: String,
    trim: true,
  },
  experience: {
    type: Number, // years
    default: 0,
  },
  phone: {
    type: String,
    trim: true,
  },
  consultationFee: {
    type: Number,
    default: 500,
  },
  availability: [availabilitySlotSchema],
  bio: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Doctor', doctorSchema);
