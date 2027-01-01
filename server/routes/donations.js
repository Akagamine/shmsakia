import express from 'express';
import { body, query } from 'express-validator';
import Donation from '../models/Donation.js';
import { protect, authorize, optionalAuth, isAdmin, isPublisher } from '../middleware/auth.js';

const router = express.Router();

const generateReceiptNumber = () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `RCPT-${year}${month}${day}-${random}`;
};

router.get('/', protect, isAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.search) {
      filter.$or = [
        { donorName: new RegExp(req.query.search, 'i') },
        { donorEmail: new RegExp(req.query.search, 'i') },
        { transactionId: new RegExp(req.query.search, 'i') },
        { receiptNumber: new RegExp(req.query.search, 'i') }
      ];
    }
    if (req.query.startDate || req.query.endDate) {
      filter.createdAt = {};
      if (req.query.startDate) filter.createdAt.$gte = new Date(req.query.startDate);
      if (req.query.endDate) filter.createdAt.$lte = new Date(req.query.endDate);
    }

    const donations = await Donation.find(filter)
      .populate('donor', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    const total = await Donation.countDocuments(filter);

    const stats = await Donation.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$paymentStatus',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    res.json({
      success: true,
      count: donations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: donations,
      stats
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const totalStats = await Donation.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalCount: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      }
    ]);

    const byType = await Donation.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const monthly = await Donation.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    const topDonors = await Donation.aggregate([
      { $match: { paymentStatus: 'completed', isAnonymous: false } },
      {
        $group: {
          _id: '$donorEmail',
          name: { $first: '$donorName' },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalAmount: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        totalAmount: totalStats[0]?.totalAmount || 0,
        byType,
        monthly,
        topDonors
      },
      total: totalStats[0] || { totalAmount: 0, totalCount: 0, avgAmount: 0 }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', optionalAuth, [
  body('donorName').trim().notEmpty().withMessage('اسم المتبرع مطلوب'),
  body('donorEmail').isEmail().withMessage('بريد إلكتروني غير صالح'),
  body('amount').isNumeric().withMessage('المبلغ يجب أن يكون رقماً').custom(val => val >= 1).withMessage('المبلغ يجب أن يكون 1 على الأقل'),
  body('type').optional().isIn(['general', 'project', 'camp', 'emergency', 'zakat', 'sadaqah']).withMessage('نوع غير صالح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const donationData = {
      ...req.body,
      receiptNumber: generateReceiptNumber(),
      donor: req.user ? req.user.id : undefined
    };

    const donation = await Donation.create(donationData);

    res.status(201).json({
      success: true,
      data: donation,
      message: 'تم إنشاء طلب التبرع، يرجى إتمام الدفع'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', protect, isAdmin, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id).populate('donor', 'name email phone');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'التبرع غير موجود' });
    }

    res.json({ success: true, data: donation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', protect, isAdmin, async (req, res) => {
  try {
    let donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: 'التبرع غير موجود' });
    }

    donation = await Donation.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('donor', 'name email phone');

    res.json({ success: true, data: donation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/verify', protect, isAdmin, [
  body('transactionId').trim().notEmpty().withMessage('معرف المعاملة مطلوب'),
  body('gatewayResponse').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: 'التبرع غير موجود' });
    }

    if (donation.paymentStatus === 'completed') {
      return res.status(400).json({ success: false, message: 'هذا التبرع تم التحقق منه مسبقاً' });
    }

    donation.paymentStatus = 'completed';
    donation.transactionId = req.body.transactionId;
    donation.gatewayResponse = req.body.gatewayResponse;

    await donation.save();

    res.json({ success: true, data: donation, message: 'تم التحقق من التبرع بنجاح' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-signature'] || req.headers['stripe-signature'];
    const payload = req.body.toString();

    console.log('Webhook received:', { signature: !!signature });

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook error' });
  }
});

export default router;