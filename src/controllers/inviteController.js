const User = require('../models/User');
const InviteCode = require('../models/InviteCode');
const { generateInviteCode } = require('../utils/validators');

// Create invite code for single user
exports.createInviteCode = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { usageLimit = 1, expiryDays } = req.body;

    // Only superadmin and admin can create invite codes
    if (!['superadmin', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: Only superadmin and admin can create invite codes' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate unique code
    let code;
    let isUnique = false;
    while (!isUnique) {
      code = generateInviteCode();
      const existingCode = await InviteCode.findOne({ code });
      if (!existingCode) {
        isUnique = true;
      }
    }

    // Calculate expiry date if provided
    let expiresAt = null;
    if (expiryDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiryDays);
    }

    // Create invite code
    const inviteCode = await InviteCode.create({
      code,
      createdBy: userId,
      usageLimit: Math.max(1, usageLimit), // Minimum 1
      expiresAt,
    });

    return res.status(201).json({
      message: 'Invite code created successfully',
      inviteCode: {
        id: inviteCode._id,
        code: inviteCode.code,
        usageLimit: inviteCode.usageLimit,
        expiresAt: inviteCode.expiresAt,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error creating invite code', error: error.message });
  }
};

// Get all invite codes created by current user
exports.getMyInviteCodes = async (req, res) => {
  try {
    const userId = req.user.userId;

    const inviteCodes = await InviteCode.find({ createdBy: userId })
      .select('code usageLimit usageCount isActive expiresAt createdAt');

    return res.status(200).json({
      inviteCodes,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error fetching invite codes', error: error.message });
  }
};

// Get users created by a specific invite code
exports.getUsersByInviteCode = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { inviteCodeId } = req.params;

    const inviteCode = await InviteCode.findById(inviteCodeId);

    if (!inviteCode) {
      return res.status(404).json({ message: 'Invite code not found' });
    }

    // Only creator can view users from their invite code
    if (inviteCode.createdBy.toString() !== userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const users = await User.find({ inviteCodeUsed: inviteCodeId })
      .select('phoneNumber name email role createdAt');

    return res.status(200).json({
      inviteCode: {
        code: inviteCode.code,
        usageLimit: inviteCode.usageLimit,
        usageCount: inviteCode.usageCount,
      },
      users,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// Deactivate invite code
exports.deactivateInviteCode = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { inviteCodeId } = req.params;

    const inviteCode = await InviteCode.findById(inviteCodeId);

    if (!inviteCode) {
      return res.status(404).json({ message: 'Invite code not found' });
    }

    // Only creator can deactivate
    if (inviteCode.createdBy.toString() !== userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    inviteCode.isActive = false;
    await inviteCode.save();

    return res.status(200).json({
      message: 'Invite code deactivated successfully',
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error deactivating invite code', error: error.message });
  }
};
