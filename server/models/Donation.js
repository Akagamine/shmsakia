import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  donorName: {
    type: String,
    required: true,
    trim: true
  },
  donorEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  donorPhone: {
    type: String,
    trim: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  currency: {
    type: String,
    default: 'SAR'
  },
  type: {
    type: String,
    enum: ['general', 'project', 'camp', 'emergency', 'zakat', 'sadaqah'],
    default: 'general'
  },
  project: {
    type: String,
    trim: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringInterval: {
    type: String,
    enum: ['monthly', 'quarterly', 'yearly']
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'bank_transfer', 'apple_pay', 'stc_pay', 'cash'],
    default: 'card'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    sparse: true
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed
  },
  receiptNumber: {
    type: String,
    unique: true
  },
  receiptSent: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

donationSchema.index({ donorEmail: 1 });
donationSchema.index({ paymentStatus: 1, createdAt: -1 });

export default mongoose.model('Donation', donationSchema);