const User = require('../models/User');

// Get all users (superadmin only)
exports.getAllUsers = async (req, res) => {
  try {
    // Only superadmin can view all users
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Forbidden: Only superadmin can view all users' });
    }

    const users = await User.find()
      .select('phoneNumber name email role createdAt')
      .populate('invitedBy', 'phoneNumber name');

    return res.status(200).json({ users });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// Update user role (superadmin only)
exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    // Only superadmin can change roles
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Forbidden: Only superadmin can change roles' });
    }

    if (!['user', 'admin', 'superadmin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('phoneNumber name email role');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'User role updated successfully',
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error updating user role', error: error.message });
  }
};

// Deactivate user (superadmin only)
exports.deactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Only superadmin can deactivate users
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Forbidden: Only superadmin can deactivate users' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    ).select('phoneNumber name email role isActive');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'User deactivated successfully',
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error deactivating user', error: error.message });
  }
};

// Reactivate user (superadmin only)
exports.reactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Only superadmin can reactivate users
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Forbidden: Only superadmin can reactivate users' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: true },
      { new: true }
    ).select('phoneNumber name email role isActive');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'User reactivated successfully',
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error reactivating user', error: error.message });
  }
};
