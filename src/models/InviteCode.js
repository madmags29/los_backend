const mongoose = require('mongoose');
const crypto = require('crypto');

const inviteCodeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  usageLimit: {
    type: Number,
    default: 1, // 1 for single user, N for bulk invites
  },
  usageCount: {
    type: Number,
    default: 0,
  },
  usedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  expiresAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Generate unique invite code
inviteCodeSchema.static('generateCode', function() {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
});

module.exports = mongoose.model('InviteCode', inviteCodeSchema);
