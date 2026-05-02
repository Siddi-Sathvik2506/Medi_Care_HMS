const express = require('express');
const router = express.Router();
const {
  getProfile, updateProfile, uploadReport, getReports,
  addMedicalHistory, getAllPatients, getPatientById,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/profile', protect, authorize('patient'), getProfile);
router.put('/profile', protect, authorize('patient'), updateProfile);
router.post('/reports', protect, authorize('patient'), upload.single('report'), uploadReport);
router.get('/reports', protect, authorize('patient'), getReports);
router.post('/history', protect, authorize('patient'), addMedicalHistory);
router.get('/', protect, authorize('admin'), getAllPatients);
router.get('/:id', protect, authorize('doctor', 'admin'), getPatientById);

module.exports = router;
