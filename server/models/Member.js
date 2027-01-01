import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  memberNumber: {
    type: String,
    required: true
  },
  scoutRank: {
    type: String,
    enum: ['زهرات', 'أشبال', 'كشافة', 'جوالة', 'قادة', 'رواد'],
    required: true
  },
  troop: {
    type: String,
    trim: true
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['نشط', 'منتهي', 'معلق', 'مفصول'],
    default: 'نشط'
  },
  emergencyContact: {
    name: String,
    phone: String,
    relation: String
  },
  medicalInfo: {
    bloodType: String,
    allergies: String,
    medications: String,
    conditions: String
  },
  achievements: [{
    title: String,
    date: Date,
    description: String
  }],
  payments: [{
    amount: Number,
    date: Date,
    type: {
      type: String,
      enum: ['عضوية', 'مخيم', 'زي', 'أخرى']
    },
    reference: String,
    status: {
      type: String,
      enum: ['مكتمل', 'معلق', 'فشل'],
      default: 'مكتمل'
    }
  }],
  documents: [{
    name: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

memberSchema.index({ user: 1 });
memberSchema.index({ status: 1, scoutRank: 1 });

export default mongoose.model('Member', memberSchema);