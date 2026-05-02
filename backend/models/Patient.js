const mongoose = require('mongoose');

const medicalHistorySchema = new mongoose.Schema({
  condition: String,
  diagnosis: String,
  date: { type: Date, default: Date.now },
  notes: String,
});

const patientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: 0,
    max: 150,
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: [true, 'Gender is required'],
  },
  phone: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''],
    default: '',
  },
  medicalHistory: [medicalHistorySchema],
  medicalReports: [
    {
      filename: String,
      originalName: String,
      uploadedAt: { type: Date, default: Date.now },
      description: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Patient', patientSchema);
