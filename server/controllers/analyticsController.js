const Device = require('../models/Device');
const Alert = require('../models/Alert');
const ScanLog = require('../models/ScanLog');
const AppPermission = require('../models/AppPermission');

const getDeviceStats = async (req, res) => {
  try {
    const stats = await Device.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const total = stats.reduce((acc, s) => acc + s.count, 0);
    const byStatus = {};
    stats.forEach((s) => { byStatus[s._id] = s.count; });

    return res.json({ total, byStatus });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get device stats', error: error.message });
  }
};

const getAlertStats = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const bySeverity = await Alert.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]);

    const byDay = await Alert.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return res.json({ bySeverity, byDay });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get alert stats', error: error.message });
  }
};

const getScanStats = async (req, res) => {
  try {
    const stats = await ScanLog.aggregate([
      { $group: { _id: '$result', count: { $sum: 1 } } },
    ]);

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get scan stats', error: error.message });
  }
};

const getTopRiskyApps = async (req, res) => {
  try {
    const apps = await AppPermission.aggregate([
      { $match: { riskLevel: { $in: ['high', 'medium'] } } },
      { $group: { _id: '$appName', count: { $sum: 1 }, riskLevel: { $first: '$riskLevel' } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    return res.json(apps);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get top risky apps', error: error.message });
  }
};

module.exports = { getDeviceStats, getAlertStats, getScanStats, getTopRiskyApps };
