import express from 'express';
import { body, validationResult } from 'express-validator';
import Message from '../models/Message.js';
import { protect, isAdmin, isSuperAdmin } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/contact
// @desc    Send a contact message
// @access  Public
router.post(
  '/',
  [
    body('name', 'الاسم مطلوب').notEmpty(),
    body('email', 'البريد الإلكتروني غير صحيح').isEmail(),
    body('subject', 'الموضوع مطلوب').notEmpty(),
    body('message', 'الرسالة مطلوبة').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { name, email, phone, subject, message } = req.body;

      const newMessage = await Message.create({
        name,
        email,
        phone,
        subject,
        message
      });

      res.status(201).json({
        success: true,
        message: 'تم إرسال رسالتك بنجاح. سنقوم بالرد عليك في أقرب وقت ممكن.',
        data: newMessage
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'خطأ في الخادم' });
    }
  }
);

// @route   GET /api/contact
// @desc    Get all contact messages
// @access  Private/Admin
router.get('/', protect, isAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.status) query.status = req.query.status;

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments(query);

    res.json({
      success: true,
      data: messages,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'خطأ في الخادم' });
  }
});

// @route   PATCH /api/contact/:id
// @desc    Update message status or notes
// @access  Private/Admin
router.patch('/:id', protect, isAdmin, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ success: false, message: 'الرسالة غير موجودة' });
    }

    const { status, adminNotes } = req.body;
    if (status) message.status = status;
    if (adminNotes !== undefined) message.adminNotes = adminNotes;

    await message.save();

    res.json({ success: true, data: message });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'خطأ في الخادم' });
  }
});

// @route   DELETE /api/contact/:id
// @desc    Delete a message
// @access  Private/Admin
router.delete('/:id', protect, isAdmin, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ success: false, message: 'الرسالة غير موجودة' });
    }

    await message.deleteOne();

    res.json({ success: true, message: 'تم حذف الرسالة بنجاح' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'خطأ في الخادم' });
  }
});

export default router;
