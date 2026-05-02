const express = require('express');
const router = express.Router();
const {
  getProfile, updateProfile, getAllDoctors, getDoctorById,
  updateAvailability, getSpecializations, toggleDoctorStatus,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/specializations', getSpecializations);
router.get('/profile', protect, authorize('doctor'), getProfile);
router.put('/profile', protect, authorize('doctor'), updateProfile);
router.put('/availability', protect, authorize('doctor'), updateAvailability);
router.get('/', protect, getAllDoctors);
router.get('/:id', protect, getDoctorById);
router.put('/:id/status', protect, authorize('admin'), toggleDoctorStatus);

module.exports = router;
