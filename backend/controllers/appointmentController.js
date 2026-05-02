const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Billing = require('../models/Billing');

// @desc    Book appointment
// @route   POST /api/appointments
// @access  Private (patient)
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, timeSlot, reason } = req.body;

    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive)
      return res.status(404).json({ success: false, message: 'Doctor not found or inactive' });

    // Check for conflicting appointment
    const conflict = await Appointment.findOne({
      doctorId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      status: { $in: ['pending', 'confirmed'] },
    });
    if (conflict)
      return res.status(400).json({ success: false, message: 'This time slot is already booked' });

    const appointment = await Appointment.create({
      patientId: patient._id,
      doctorId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      reason,
    });

    await appointment.populate([
      { path: 'patientId', populate: { path: 'userId', select: 'username email' } },
      { path: 'doctorId', populate: { path: 'userId', select: 'username email' } },
    ]);

    res.status(201).json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient's appointments
// @route   GET /api/appointments/my
// @access  Private (patient)
exports.getMyAppointments = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const appointments = await Appointment.find({ patientId: patient._id })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'username email' } })
      .sort({ appointmentDate: -1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor's appointments
// @route   GET /api/appointments/doctor
// @access  Private (doctor)
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const { status, date } = req.query;
    let filter = { doctorId: doctor._id };
    if (status) filter.status = status;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.appointmentDate = { $gte: start, $lt: end };
    }

    const appointments = await Appointment.find(filter)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'username email' } })
      .sort({ appointmentDate: 1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private (doctor, admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    appointment.status = status;
    if (notes) appointment.notes = notes;
    await appointment.save();

    // Auto-generate bill when appointment is completed
    if (status === 'completed') {
      const doctor = await Doctor.findById(appointment.doctorId);
      const existingBill = await Billing.findOne({ appointmentId: appointment._id });
      if (!existingBill && doctor) {
        await Billing.create({
          patientId: appointment.patientId,
          appointmentId: appointment._id,
          items: [{ description: 'Consultation Fee', amount: doctor.consultationFee }],
          subtotal: doctor.consultationFee,
          tax: Math.round(doctor.consultationFee * 0.05),
          amount: Math.round(doctor.consultationFee * 1.05),
        });
      }
    }

    res.json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (patient)
exports.cancelAppointment = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: patient._id });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.status === 'completed')
      return res.status(400).json({ success: false, message: 'Cannot cancel a completed appointment' });

    appointment.status = 'cancelled';
    await appointment.save();
    res.json({ success: true, message: 'Appointment cancelled', appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments (admin)
// @route   GET /api/appointments
// @access  Private (admin)
exports.getAllAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let filter = {};
    if (status) filter.status = status;

    const appointments = await Appointment.find(filter)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'username email' } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'username email' } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Appointment.countDocuments(filter);
    res.json({ success: true, count: appointments.length, total, appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'username email' } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'username email' } });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};
