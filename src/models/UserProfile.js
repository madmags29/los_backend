const mongoose = require('mongoose');

const UserProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, default: '' },
    mobile: { type: String, default: '', index: true },
    weight: { type: Number, default: 0 },
    age: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    gender: { type: String, enum: ['Male', 'Female'], default: 'Male' },
    activityLevel: { type: String, default: 'Sedentary' },
    goal: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserProfile', UserProfileSchema);
