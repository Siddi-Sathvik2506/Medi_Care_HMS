const Billing = require('../models/Billing');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

// @desc    Get patient's bills
// @route   GET /api/billing/my
// @access  Private (patient)
exports.getMyBills = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const bills = await Billing.find({ patientId: patient._id })
      .populate({
        path: 'appointmentId',
        populate: { path: 'doctorId', populate: { path: 'userId', select: 'username' } },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, bills });
  } catch (error) {
    next(error);
  }
};

// @desc    Process payment (mock)
// @route   PUT /api/billing/:id/pay
// @access  Private (patient)
exports.processPayment = async (req, res, next) => {
  try {
    const { paymentMethod } = req.body;
    const bill = await Billing.findById(req.params.id);
    if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });
    if (bill.paymentStatus === 'paid')
      return res.status(400).json({ success: false, message: 'Bill already paid' });

    // Mock payment processing — always succeeds
    bill.paymentStatus = 'paid';
    bill.paymentMethod = paymentMethod || 'mock';
    bill.paymentDate = new Date();
    await bill.save();

    res.json({
      success: true,
      message: 'Payment processed successfully (mock)',
      bill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bills (admin/staff)
// @route   GET /api/billing
// @access  Private (admin)
exports.getAllBills = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let filter = {};
    if (status) filter.paymentStatus = status;

    const bills = await Billing.find(filter)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'username email' } })
      .populate({ path: 'appointmentId', populate: { path: 'doctorId', populate: { path: 'userId', select: 'username' } } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Billing.countDocuments(filter);
    const totalRevenue = await Billing.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({
      success: true,
      count: bills.length,
      total,
      totalRevenue: totalRevenue[0]?.total || 0,
      bills,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create bill manually (admin)
// @route   POST /api/billing
// @access  Private (admin)
exports.createBill = async (req, res, next) => {
  try {
    const { patientId, appointmentId, items, subtotal, tax, discount } = req.body;
    const amount = subtotal + (tax || 0) - (discount || 0);

    const bill = await Billing.create({ patientId, appointmentId, items, subtotal, tax, discount, amount });
    res.status(201).json({ success: true, bill });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bill by ID
// @route   GET /api/billing/:id
// @access  Private
exports.getBillById = async (req, res, next) => {
  try {
    const bill = await Billing.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'username email' } })
      .populate({ path: 'appointmentId', populate: { path: 'doctorId', populate: { path: 'userId', select: 'username' } } });
    if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });
    res.json({ success: true, bill });
  } catch (error) {
    next(error);
  }
};
