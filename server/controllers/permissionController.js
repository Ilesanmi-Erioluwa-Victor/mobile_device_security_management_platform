const AppPermission = require('../models/AppPermission');
const Device = require('../models/Device');
const { calculateRisk } = require('../utils/riskCalculator');
const logActivity = require('../utils/logActivity');

const addPermission = async (req, res) => {
  try {
    const { device, appName, permissions } = req.body;

    const deviceDoc = await Device.findById(device);
    if (!deviceDoc) {
      return res.status(404).json({ message: 'Device not found' });
    }

    if (deviceDoc.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const riskLevel = calculateRisk(permissions);

    const permission = await AppPermission.create({
      device,
      appName,
      permissions,
      riskLevel,
    });

    await logActivity({
      user: req.user._id,
      device: device,
      eventType: 'app_install',
      description: `${appName} installed with ${permissions.length} permissions (risk: ${riskLevel})`,
      metadata: { permissions, riskLevel },
    });

    return res.status(201).json(permission);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add permission', error: error.message });
  }
};

const getPermissionsByDevice = async (req, res) => {
  try {
    const permissions = await AppPermission.find({ device: req.params.deviceId })
      .sort({ createdAt: -1 });
    return res.json(permissions);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch permissions', error: error.message });
  }
};

const updatePermission = async (req, res) => {
  try {
    const { permissions } = req.body;

    const existing = await AppPermission.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Permission record not found' });
    }

    const riskLevel = calculateRisk(permissions);

    existing.permissions = permissions;
    existing.riskLevel = riskLevel;
    await existing.save();

    await logActivity({
      user: req.user._id,
      device: existing.device,
      eventType: 'permission_change',
      description: `Permissions updated for ${existing.appName} (risk: ${riskLevel})`,
      metadata: { permissions, riskLevel },
    });

    return res.json(existing);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update permission', error: error.message });
  }
};

const deletePermission = async (req, res) => {
  try {
    const permission = await AppPermission.findByIdAndDelete(req.params.id);

    if (!permission) {
      return res.status(404).json({ message: 'Permission record not found' });
    }

    return res.json({ message: 'Permission record deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete permission', error: error.message });
  }
};

module.exports = {
  addPermission,
  getPermissionsByDevice,
  updatePermission,
  deletePermission,
};
