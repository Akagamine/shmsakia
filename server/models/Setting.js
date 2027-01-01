import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  group: {
    type: String,
    enum: ['general', 'appearance', 'seo', 'social', 'payment', 'email', 'notification'],
    default: 'general'
  },
  label: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  type: {
    type: String,
    enum: ['string', 'number', 'boolean', 'json', 'image', 'color', 'select'],
    default: 'string'
  },
  options: [{
    value: String,
    label: String
  }],
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model('Setting', settingSchema);