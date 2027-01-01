import express from 'express';
import { body, query } from 'express-validator';
import Member from '../models/Member.js';
import User from '../models/User.js';
import { protect, authorize, optionalAuth, isAdmin, isLeader, isPublisher } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, isAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.scoutRank) filter.scoutRank = req.query.scoutRank;
    if (req.query.search) {
      filter.$or = [
        { memberNumber: new RegExp(req.query.search, 'i') },
        { 'user.name': new RegExp(req.query.search, 'i') },
        { 'user.email': new RegExp(req.query.search, 'i') }
      ];
    }

    const members = await Member.find(filter)
      .populate('user', 'name email phone avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    const total = await Member.countDocuments(filter);

    res.json({
      success: true,
      count: members.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: members
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const stats = await Member.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const rankStats = await Member.aggregate([
      {
        $group: {
          _id: '$scoutRank',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Member.countDocuments();
    const active = await Member.countDocuments({ status: 'نشط' });
    const expiring = await Member.countDocuments({
      status: 'نشط',
      expiryDate: { $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
    });

    // Count events from Content collection
    const { default: Content } = await import('../models/Content.js');
    const totalEvents = await Content.countDocuments({ type: 'event' });

    res.json({
      success: true,
      data: {
        totalMembers: total,
        totalEvents: totalEvents,
        active,
        expiring,
        byStatus: stats,
        byRank: rankStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/my-profile', protect, async (req, res) => {
  try {
    const member = await Member.findOne({ user: req.user.id })
      .populate('user', 'name email phone avatar');

    if (!member) {
      return res.status(404).json({ success: false, message: 'ملف العضوية غير موجود' });
    }

    res.json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', protect, isAdmin, async (req, res) => {
  try {
    const member = await Member.findById(req.params.id)
      .populate('user', 'name email phone avatar');

    if (!member) {
      return res.status(404).json({ success: false, message: 'العضو غير موجود' });
    }

    res.json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, isAdmin, [
  body('user').isMongoId().withMessage('معرف مستخدم غير صالح'),
  body('memberNumber').trim().notEmpty().withMessage('رقم العضوية مطلوب'),
  body('scoutRank').isIn(['زهرات', 'أشبال', 'كشافة', 'جوالة', 'قادة', 'رواد']).withMessage('رتبة غير صالحة'),
  body('troop').optional().trim(),
  body('joinDate').optional().isISO8601().withMessage('تاريخ انضمام غير صالح'),
  body('expiryDate').optional().isISO8601().withMessage('تاريخ انتهاء غير صالح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const user = await User.findById(req.body.user);
    if (!user) {
      return res.status(400).json({ success: false, message: 'المستخدم غير موجود' });
    }

    const existingMember = await Member.findOne({ user: req.body.user });
    if (existingMember) {
      return res.status(400).json({ success: false, message: 'هذا المستخدم لديه عضوية بالفعل' });
    }

    const member = await Member.create(req.body);
    await member.populate('user', 'name email phone avatar');

    res.status(201).json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', protect, isAdmin, async (req, res) => {
  try {
    let member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'العضو غير موجود' });
    }

    member = await Member.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('user', 'name email phone avatar');

    res.json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/renew', protect, isAdmin, [
  body('expiryDate').isISO8601().withMessage('تاريخ انتهاء غير صالح'),
  body('amount').optional().isNumeric().withMessage('المبلغ يجب أن يكون رقماً')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'العضو غير موجود' });
    }

    member.expiryDate = req.body.expiryDate;
    member.status = 'نشط';

    if (req.body.amount) {
      member.payments.push({
        amount: req.body.amount,
        date: new Date(),
        type: 'عضوية',
        reference: req.body.reference || `REN-${Date.now()}`,
        status: 'مكتمل'
      });
    }

    await member.save();
    await member.populate('user', 'name email phone avatar');

    res.json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:id/achievements', protect, isAdmin, [
  body('title').trim().notEmpty().withMessage('العنوان مطلوب'),
  body('date').isISO8601().withMessage('تاريخ غير صالح'),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'العضو غير موجود' });
    }

    member.achievements.push({
      title: req.body.title,
      date: req.body.date,
      description: req.body.description
    });

    await member.save();
    res.json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', protect, isSuperAdmin, async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'العضو غير موجود' });
    }

    await member.deleteOne();
    res.json({ success: true, message: 'تم الحذف بنجاح' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;