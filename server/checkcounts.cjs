const mongoose = require('mongoose');

const Member = new mongoose.Schema({ status: String, scoutRank: String, createdAt: Date, expiryDate: Date });
const Donation = new mongoose.Schema({ paymentStatus: String, amount: Number });

mongoose.connect('mongodb://localhost:27018/scout-association').then(async () => {
  const M = mongoose.model('Member', Member);
  const D = mongoose.model('Donation', Donation);
  console.log('total members:', await M.countDocuments());
  console.log('by status:', await M.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]));
  console.log('total donations:', await D.countDocuments());
  console.log('completed:', await D.aggregate([{ $match: { paymentStatus: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]));
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });