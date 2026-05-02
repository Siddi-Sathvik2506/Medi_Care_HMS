const Patient = require('../models/Patient');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const Billing = require('../models/Billing');

// @desc    Get patient profile
// @route   GET /api/patients/profile
// @access  Private (patient)
exports.getProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id }).populate('userId', 'username email');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });
    res.json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/profile
// @access  Private (patient)
exports.updateProfile = async (req, res, next) => {
  try {
    const { age, gender, phone, address, bloodGroup } = req.body;
    const patient = await Patient.findOneAndUpdate(
      { userId: req.user._id },
      { age, gender, phone, address, bloodGroup },
      { new: true, runValidators: true }
    ).populate('userId', 'username email');

    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload medical report
// @route   POST /api/patients/reports
// @access  Private (patient)
exports.uploadReport = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    patient.medicalReports.push({
      filename: req.file.filename,
      originalName: req.file.originalname,
      description: req.body.description || '',
    });
    await patient.save();

    res.status(201).json({
      success: true,
      message: 'Report uploaded successfully',
      report: patient.medicalReports[patient.medicalReports.length - 1],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient's medical reports
// @route   GET /api/patients/reports
// @access  Private (patient)
exports.getReports = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, reports: patient.medicalReports });
  } catch (error) {
    next(error);
  }
};

// @desc    Add medical history entry
// @route   POST /api/patients/history
// @access  Private (patient)
exports.addMedicalHistory = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    patient.medicalHistory.push(req.body);
    await patient.save();
    res.status(201).json({ success: true, medicalHistory: patient.medicalHistory });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all patients (admin)
// @route   GET /api/patients
// @access  Private (admin)
exports.getAllPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find().populate('userId', 'username email createdAt');
    res.json({ success: true, count: patients.length, patients });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient by ID (doctor/admin)
// @route   GET /api/patients/:id
// @access  Private (doctor, admin)
exports.getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('userId', 'username email');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};
