import express from 'express';
import { body } from 'express-validator';
import Setting from '../models/Setting.js';
import { protect, isAdmin, isSuperAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = req.query.public === 'true' ? { isPublic: true } : {};
    if (req.query.group) filter.group = req.query.group;

    const settings = await Setting.find(filter).sort('group key');

    const grouped = settings.reduce((acc, setting) => {
      if (!acc[setting.group]) acc[setting.group] = [];
      acc[setting.group].push(setting);
      return acc;
    }, {});

    res.json({ success: true, data: grouped });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:key', async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: req.params.key });
    if (!setting) {
      return res.status(404).json({ success: false, message: 'الإعداد غير موجود' });
    }
    res.json({ success: true, data: setting });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:key', protect, isAdmin, [
  body('value').notEmpty().withMessage('القيمة مطلوبة')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const setting = await Setting.findOneAndUpdate(
      { key: req.params.key },
      { value: req.body.value },
      { new: true, runValidators: true, upsert: true }
    );

    res.json({ success: true, data: setting });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, isSuperAdmin, [
  body('key').trim().notEmpty().withMessage('المفتاح مطلوب'),
  body('value').notEmpty().withMessage('القيمة مطلوبة'),
  body('label').trim().notEmpty().withMessage('العنوان مطلوب'),
  body('group').isIn(['general', 'appearance', 'seo', 'social', 'payment', 'email', 'notification']).withMessage('مجموعة غير صالحة'),
  body('type').isIn(['string', 'number', 'boolean', 'json', 'image', 'color', 'select']).withMessage('نوع غير صالح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const existing = await Setting.findOne({ key: req.body.key });
    if (existing) {
      return res.status(400).json({ success: false, message: 'المفتاح موجود بالفعل' });
    }

    const setting = await Setting.create(req.body);
    res.status(201).json({ success: true, data: setting });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:key', protect, isSuperAdmin, async (req, res) => {
  try {
    const setting = await Setting.findOneAndDelete({ key: req.params.key });
    if (!setting) {
      return res.status(404).json({ success: false, message: 'الإعداد غير موجود' });
    }
    res.json({ success: true, message: 'تم الحذف بنجاح' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;