const DailyLog = require('../models/DailyLog');

exports.getLogs = async (req, res) => {
  try {
    const query = [];
    if (req.user.userId) query.push({ user: req.user.userId });
    if (req.user.phoneNumber) query.push({ phoneNumber: req.user.phoneNumber });

    const logs = await DailyLog.find(query.length ? { $or: query } : {})
      .sort({ date: -1 });
    res.status(200).json({ logs });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch logs', error: err.message });
  }
};

exports.upsertLog = async (req, res) => {
  try {
    const { date, data } = req.body;
    if (!date || !data) return res.status(400).json({ message: 'date and data required' });

    const identifiers = [];
    if (req.user.userId) identifiers.push({ user: req.user.userId, date });
    if (req.user.phoneNumber) identifiers.push({ phoneNumber: req.user.phoneNumber, date });

    const update = { date, data };
    if (req.user.userId) update.user = req.user.userId;
    if (req.user.phoneNumber) update.phoneNumber = req.user.phoneNumber;

    const log = await DailyLog.findOneAndUpdate(
      identifiers.length ? { $or: identifiers } : { date },
      update,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ log });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save log', error: err.message });
  }
};
