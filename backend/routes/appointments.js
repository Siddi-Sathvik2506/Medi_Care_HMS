const express = require('express');
const router = express.Router();
const {
  bookAppointment, getMyAppointments, getDoctorAppointments,
  updateStatus, cancelAppointment, getAllAppointments, getAppointmentById,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/my', protect, authorize('patient'), getMyAppointments);
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);
router.get('/', protect, authorize('admin'), getAllAppointments);
router.get('/:id', protect, getAppointmentById);
router.put('/:id/status', protect, authorize('doctor', 'admin'), updateStatus);
router.put('/:id/cancel', protect, authorize('patient'), cancelAppointment);

module.exports = router;
