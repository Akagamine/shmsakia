import mongoose from 'mongoose';
import slugify from 'slugify';

const contentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'العنوان مطلوب'],
    trim: true,
    maxlength: 200
  },
  slug: {
    type: String,
    lowercase: true
  },
  excerpt: {
    type: String,
    maxlength: 500
  },
  content: {
    type: String,
    required: [true, 'المحتوى مطلوب']
  },
  type: {
    type: String,
    enum: ['news', 'event', 'gallery', 'page', 'announcement'],
    required: true
  },
  category: {
    type: String,
    trim: true
  },
  featuredImage: {
    type: String,
    default: ''
  },
  images: [{
    url: String,
    caption: String
  }],
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  publishAt: {
    type: Date
  },
  eventDate: {
    type: Date
  },
  eventLocation: {
    type: String
  },
  eventPrice: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  seo: {
    metaTitle: String,
    metaDescription: String,
    metaKeywords: [String]
  }
}, {
  timestamps: true
});

contentSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, locale: 'ar' });
  }
  next();
});

contentSchema.index({ type: 1, status: 1 });
contentSchema.index({ publishAt: -1 });
contentSchema.index({ isFeatured: 1, type: 1 });

export default mongoose.model('Content', contentSchema);