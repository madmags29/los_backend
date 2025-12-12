const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ensure phoneNumber is always available for downstream lookups
    if (!decoded.phoneNumber) {
      const user = await User.findById(decoded.userId).select('phoneNumber');
      if (!user) return res.status(401).json({ message: 'Invalid token' });
      decoded.phoneNumber = user.phoneNumber;
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authMiddleware;
