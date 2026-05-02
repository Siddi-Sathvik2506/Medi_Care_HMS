const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

// @desc    Add prescription
// @route   POST /api/prescriptions
// @access  Private (doctor)
exports.addPrescription = async (req, res, next) => {
  try {
    const { patientId, appointmentId, medicines, diagnosis, notes, followUpDate } = req.body;

    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const prescription = await Prescription.create({
      patientId,
      doctorId: doctor._id,
      appointmentId,
      medicines,
      diagnosis,
      notes,
      followUpDate,
    });

    await prescription.populate([
      { path: 'patientId', populate: { path: 'userId', select: 'username email' } },
      { path: 'doctorId', populate: { path: 'userId', select: 'username email' } },
    ]);

    res.status(201).json({ success: true, prescription });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient's prescriptions
// @route   GET /api/prescriptions/my
// @access  Private (patient)
exports.getMyPrescriptions = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const prescriptions = await Prescription.find({ patientId: patient._id })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'username email' } })
      .populate('appointmentId', 'appointmentDate timeSlot')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: prescriptions.length, prescriptions });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor's issued prescriptions
// @route   GET /api/prescriptions/doctor
// @access  Private (doctor)
exports.getDoctorPrescriptions = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const prescriptions = await Prescription.find({ doctorId: doctor._id })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'username email' } })
      .sort({ createdAt: -1 });

    res.json({ success: true, prescriptions });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
exports.getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'username email' } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'username email' } })
      .populate('appointmentId');
    if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });
    res.json({ success: true, prescription });
  } catch (error) {
    next(error);
  }
};
