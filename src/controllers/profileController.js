const UserProfile = require('../models/UserProfile');

exports.getProfile = async (req, res) => {
  try {
    const query = [];
    if (req.user.userId) query.push({ user: req.user.userId });
    if (req.user.phoneNumber) query.push({ mobile: req.user.phoneNumber });

    let profile = await UserProfile.findOne(query.length ? { $or: query } : {});

    // Keep profile.mobile in sync with authenticated phone number
    if (profile && req.user.phoneNumber && profile.mobile !== req.user.phoneNumber) {
      profile.mobile = req.user.phoneNumber;
      await profile.save();
    }

    res.status(200).json({ profile });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile', error: err.message });
  }
};

exports.upsertProfile = async (req, res) => {
  try {
    const payload = { ...req.body, user: req.user.userId };

    // Always sync mobile with the authenticated user's phone number
    if (req.user.phoneNumber) {
      payload.mobile = req.user.phoneNumber;
    }

    const query = [];
    if (req.user.userId) query.push({ user: req.user.userId });
    if (req.user.phoneNumber) query.push({ mobile: req.user.phoneNumber });

    const profile = await UserProfile.findOneAndUpdate(
      query.length ? { $or: query } : {},
      payload,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ profile });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save profile', error: err.message });
  }
};
