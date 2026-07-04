const Alert = require('../models/Alert');
const ActivityLog = require('../models/ActivityLog');

const getMyAlerts = async (req, res) => {
  try {
    const { severity, isRead, type } = req.query;
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.user = req.user._id;
    }

    if (severity) filter.severity = severity;
    if (isRead !== undefined) filter.isRead = isRead === 'true';
    if (type) filter.type = type;

    const alerts = await Alert.find(filter)
      .populate('device', 'deviceName')
      .sort({ createdAt: -1 });

    return res.json(alerts);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch alerts', error: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    return res.json(alert);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update alert', error: error.message });
  }
};

const getActivityLog = async (req, res) => {
  try {
    const { eventType } = req.query;
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.user = req.user._id;
    }

    if (eventType) filter.eventType = eventType;

    const logs = await ActivityLog.find(filter)
      .populate('device', 'deviceName')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json(logs);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch activity log', error: error.message });
  }
};

module.exports = { getMyAlerts, markAsRead, getActivityLog };
