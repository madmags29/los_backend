const User = require('../models/User');
const OTP = require('../models/OTP');
const InviteCode = require('../models/InviteCode');
const bcrypt = require('bcryptjs');
// const twilio = require('../config/twilio');
const { generateOTP, validatePhoneNumber, validateEmail } = require('../utils/validators');
const { generateToken } = require('../utils/auth');

// Send OTP to phone number
exports.sendOTP = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    if (!validatePhoneNumber(phoneNumber)) {
      return res.status(400).json({ message: 'Invalid phone number format' });
    }

    // Generate OTP
    const otp = generateOTP();

    // Save OTP to database
    await OTP.deleteMany({ phoneNumber }); // Remove old OTPs
    await OTP.create({
      phoneNumber,
      otp,
      isVerified: false,
    });

    // Send OTP via Twilio (commented out for development)
    // await twilio.messages.create({
    //   body: `Your OTP is: ${otp}`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phoneNumber,
    // });

    console.log(`OTP for ${phoneNumber}: ${otp}`); // For development only

    return res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error sending OTP', error: error.message });
  }
};

// Verify OTP and create/login user
exports.verifyOTPAndLogin = async (req, res) => {
  try {
    const { phoneNumber, otp, inviteCode, name, email } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({ message: 'Phone number and OTP are required' });
    }

    // Verify OTP
    const otpRecord = await OTP.findOne({ phoneNumber, otp });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // Check if user exists
    let user = await User.findOne({ phoneNumber });

    if (!user) {
      // New user - requires invite code (except superadmin)
      // Allow first user signup without invite code
      const userCount = await User.countDocuments();
      const isFirstUser = userCount === 0;
      
      if (!inviteCode && !isFirstUser && process.env.ALLOW_FIRST_SIGNUP !== 'true') {
        return res.status(400).json({ message: 'Invite code is required for new users' });
      }

      let inviteCodeRecord = null;
      let invitedBy = null;

      // Validate invite code
      if (inviteCode) {
        inviteCodeRecord = await InviteCode.findOne({ code: inviteCode, isActive: true });

        if (!inviteCodeRecord) {
          return res.status(400).json({ message: 'Invalid or expired invite code' });
        }

        // Check usage limit
        if (inviteCodeRecord.usageCount >= inviteCodeRecord.usageLimit) {
          return res.status(400).json({ message: 'Invite code usage limit exceeded' });
        }

        invitedBy = inviteCodeRecord.createdBy;
      }

      // Create new user
      user = await User.create({
        phoneNumber,
        name: name || '',
        email: email || '',
        role: isFirstUser ? 'superadmin' : (inviteCode ? 'user' : 'superadmin'), // First user is superadmin
        invitedBy,
        inviteCodeUsed: inviteCodeRecord?._id,
      });

      // Update invite code usage
      if (inviteCodeRecord) {
        inviteCodeRecord.usageCount += 1;
        inviteCodeRecord.usedBy.push(user._id);
        if (inviteCodeRecord.usageCount >= inviteCodeRecord.usageLimit) {
          inviteCodeRecord.isActive = false;
        }
        await inviteCodeRecord.save();
      }
    } else {
      // Existing user - update name/email if provided
      if (name) user.name = name;
      if (email) user.email = email;
      await user.save();
    }

    // Delete OTP
    await OTP.deleteOne({ _id: otpRecord._id });

    // Generate token
    const token = generateToken(user._id, user.role, user.phoneNumber);

    return res.status(200).json({
      message: 'Login successful',
      token,
      isPinSetupNeeded: !user.isPinSet,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error verifying OTP', error: error.message });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
};

// Set PIN for user
exports.setPin = async (req, res) => {
  try {
    const { pin } = req.body;
    const userId = req.user.userId;

    if (!pin) {
      return res.status(400).json({ message: 'PIN is required' });
    }

    // Validate PIN is 6 digits
    if (!/^\d{6}$/.test(pin)) {
      return res.status(400).json({ message: 'PIN must be exactly 6 digits' });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Hash PIN
    const hashedPin = await bcrypt.hash(pin, 10);

    user.pin = hashedPin;
    user.isPinSet = true;
    await user.save();

    return res.status(200).json({
      message: 'PIN set successfully',
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error setting PIN', error: error.message });
  }
};

// Verify PIN for login
exports.verifyPin = async (req, res) => {
  try {
    const { phoneNumber, pin } = req.body;

    if (!phoneNumber || !pin) {
      return res.status(400).json({ message: 'Phone number and PIN are required' });
    }

    const user = await User.findOne({ phoneNumber });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.isPinSet) {
      return res.status(400).json({ message: 'PIN not set. Please set PIN first' });
    }

    // Verify PIN
    const isPinValid = await bcrypt.compare(pin, user.pin);

    if (!isPinValid) {
      return res.status(400).json({ message: 'Invalid PIN' });
    }

    // Generate token
    const token = generateToken(user._id, user.role, user.phoneNumber);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error verifying PIN', error: error.message });
  }
};
