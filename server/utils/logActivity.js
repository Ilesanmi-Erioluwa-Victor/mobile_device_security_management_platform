const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ user, device, eventType, description, metadata }) => {
  try {
    await ActivityLog.create({ user, device, eventType, description, metadata });
  } catch (error) {
    console.error('Failed to log activity:', error.message);
  }
};

module.exports = logActivity;
