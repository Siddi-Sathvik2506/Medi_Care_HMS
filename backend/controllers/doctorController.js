const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get doctor profile
// @route   GET /api/doctors/profile
// @access  Private (doctor)
exports.getProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id }).populate('userId', 'username email');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    res.json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
// @access  Private (doctor)
exports.updateProfile = async (req, res, next) => {
  try {
    const { specialization, qualifications, experience, phone, consultationFee, bio, availability } = req.body;
    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      { specialization, qualifications, experience, phone, consultationFee, bio, availability },
      { new: true, runValidators: true }
    ).populate('userId', 'username email');

    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active doctors (for patient search)
// @route   GET /api/doctors
// @access  Private
exports.getAllDoctors = async (req, res, next) => {
  try {
    const { specialization, search } = req.query;
    let filter = { isActive: true };

    if (specialization) {
      filter.specialization = { $regex: specialization, $options: 'i' };
    }

    let doctors = await Doctor.find(filter).populate('userId', 'username email');

    if (search) {
      doctors = doctors.filter(
        (d) =>
          d.userId.username.toLowerCase().includes(search.toLowerCase()) ||
          d.specialization.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json({ success: true, count: doctors.length, doctors });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Private
exports.getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', 'username email');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor availability
// @route   PUT /api/doctors/availability
// @access  Private (doctor)
exports.updateAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      { availability: req.body.availability },
      { new: true }
    );
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, availability: doctor.availability });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all specializations (unique list)
// @route   GET /api/doctors/specializations
// @access  Public
exports.getSpecializations = async (req, res, next) => {
  try {
    const specs = await Doctor.distinct('specialization', { isActive: true });
    res.json({ success: true, specializations: specs });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle doctor active status (admin)
// @route   PUT /api/doctors/:id/status
// @access  Private (admin)
exports.toggleDoctorStatus = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    doctor.isActive = !doctor.isActive;
    await doctor.save();
    res.json({ success: true, isActive: doctor.isActive });
  } catch (error) {
    next(error);
  }
};
