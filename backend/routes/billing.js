const express = require('express');
const router = express.Router();
const {
  getMyBills, processPayment, getAllBills, createBill, getBillById,
} = require('../controllers/billingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, authorize('patient'), getMyBills);
router.put('/:id/pay', protect, authorize('patient'), processPayment);
router.get('/', protect, authorize('admin'), getAllBills);
router.post('/', protect, authorize('admin'), createBill);
router.get('/:id', protect, getBillById);

module.exports = router;
