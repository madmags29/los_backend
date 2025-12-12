const mongoose = require('mongoose');

const DailyLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    phoneNumber: { type: String, required: true, index: true },
    date: { type: String, required: true },
    data: { type: Object, required: true },
  },
  { timestamps: true }
);

DailyLogSchema.index({ user: 1, date: 1 }, { unique: true });
DailyLogSchema.index({ phoneNumber: 1, date: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('DailyLog', DailyLogSchema);
