import express from 'express';
import { body, query } from 'express-validator';
import Content from '../models/Content.js';
import { protect, authorize, optionalAuth, isPublisher, isLeader } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (reqQuery) => {
  const queryObj = { ...reqQuery };
  const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
  excludedFields.forEach(el => delete queryObj[el]);

  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace(/\b(gte|gt|lte|lt|in)\b/g, match => `$${match}`);

  let query = Content.find(JSON.parse(queryStr));

  if (reqQuery.search) {
    const searchRegex = new RegExp(reqQuery.search, 'i');
    query = query.or([
      { title: searchRegex },
      { content: searchRegex },
      { excerpt: searchRegex },
      { tags: searchRegex }
    ]);
  }

  if (reqQuery.sort) {
    const sortBy = reqQuery.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-publishAt -createdAt');
  }

  if (reqQuery.fields) {
    const fields = reqQuery.fields.split(',').join(' ');
    query = query.select(fields);
  } else {
    query = query.select('-__v');
  }

  const page = parseInt(reqQuery.page, 10) || 1;
  const limit = parseInt(reqQuery.limit, 10) || 10;
  const skip = (page - 1) * limit;
  query = query.skip(skip).limit(limit);

  return { query, page, limit };
};

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { query, page, limit } = buildQuery(req.query);
    const content = await query.populate('author', 'name avatar');

    const total = await Content.countDocuments(
      req.query.search ? {
        $or: [
          { title: new RegExp(req.query.search, 'i') },
          { content: new RegExp(req.query.search, 'i') },
          { excerpt: new RegExp(req.query.search, 'i') },
          { tags: new RegExp(req.query.search, 'i') }
        ],
        ...(req.query.status ? { status: req.query.status } : { status: 'published' }),
        ...(req.query.type ? { type: req.query.type } : {})
      } : {
        ...(req.query.status ? { status: req.query.status } : { status: 'published' }),
        ...(req.query.type ? { type: req.query.type } : {})
      }
    );

    res.json({
      success: true,
      count: content.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: content
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/featured', optionalAuth, async (req, res) => {
  try {
    const content = await Content.find({
      isFeatured: true,
      status: 'published',
      type: { $in: ['news', 'event'] },
      $or: [
        { publishAt: { $lte: new Date() } },
        { publishAt: { $exists: false } }
      ]
    })
    .sort('-publishAt')
    .limit(parseInt(req.query.limit) || 5)
    .populate('author', 'name avatar');

    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/slug/:slug', optionalAuth, async (req, res) => {
  try {
    const content = await Content.findOne({ slug: req.params.slug })
      .populate('author', 'name avatar');

    if (!content) {
      return res.status(404).json({ success: false, message: 'المحتوى غير موجود' });
    }

    if (content.status !== 'published' && (!req.user || req.user.role === 'user')) {
      return res.status(404).json({ success: false, message: 'المحتوى غير موجود' });
    }

    content.views += 1;
    await content.save();

    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id).populate('author', 'name avatar');

    if (!content) {
      return res.status(404).json({ success: false, message: 'المحتوى غير موجود' });
    }

    if (content.status !== 'published' && (!req.user || req.user.role === 'user')) {
      return res.status(404).json({ success: false, message: 'المحتوى غير موجود' });
    }

    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, isPublisher, [
  body('title').trim().notEmpty().withMessage('العنوان مطلوب'),
  body('content').notEmpty().withMessage('المحتوى مطلوب'),
  body('type').isIn(['news', 'event', 'gallery', 'page', 'announcement']).withMessage('نوع غير صالح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    req.body.author = req.user.id;
    const content = await Content.create(req.body);

    res.status(201).json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', protect, isPublisher, async (req, res) => {
  try {
    let content = await Content.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ success: false, message: 'المحتوى غير موجود' });
    }

    content = await Content.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('author', 'name avatar');

    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', protect, isPublisher, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ success: false, message: 'المحتوى غير موجود' });
    }

    await content.deleteOne();
    res.json({ success: true, message: 'تم الحذف بنجاح' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;