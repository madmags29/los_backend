const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT token. Embed phoneNumber so downstream controllers can map by mobile
const generateToken = (userId, role, phoneNumber) => {
  return jwt.sign(
    { userId, role, phoneNumber },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Hash password
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Compare password
const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

module.exports = {
  generateToken,
  hashPassword,
  comparePassword,
};
