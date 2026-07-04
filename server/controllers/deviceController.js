const Device = require('../models/Device');
const logActivity = require('../utils/logActivity');

const registerDevice = async (req, res) => {
  try {
    const { deviceName, deviceType, osVersion, deviceIdentifier } = req.body;

    if (!deviceName || !deviceType) {
      return res.status(400).json({ message: 'Device name and type are required' });
    }

    const device = await Device.create({
      deviceName,
      deviceType,
      osVersion,
      deviceIdentifier,
      owner: req.user._id,
    });

    await logActivity({
      user: req.user._id,
      device: device._id,
      eventType: 'device_registered',
      description: `${deviceName} (${deviceType}) registered`,
    });

    return res.status(201).json(device);
  } catch (error) {
    return res.status(500).json({ message: 'Device registration failed', error: error.message });
  }
};

const getMyDevices = async (req, res) => {
  try {
    const devices = await Device.find({ owner: req.user._id }).sort({ createdAt: -1 });
    return res.json(devices);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch devices', error: error.message });
  }
};

const getAllDevices = async (req, res) => {
  try {
    const { status, deviceType } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (deviceType) filter.deviceType = deviceType;

    const devices = await Device.find(filter)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });
    return res.json(devices);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch devices', error: error.message });
  }
};

const updateDeviceStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['active', 'flagged', 'quarantined'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const device = await Device.findByIdAndUpdate(
      req.params.id,
      { status, lastSeen: Date.now() },
      { new: true }
    );

    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }

    return res.json(device);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update device', error: error.message });
  }
};

const deleteDevice = async (req, res) => {
  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }

    if (device.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this device' });
    }

    await device.deleteOne();
    return res.json({ message: 'Device deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete device', error: error.message });
  }
};

const pingDevice = async (req, res) => {
  try {
    const device = await Device.findByIdAndUpdate(
      req.params.id,
      { lastSeen: Date.now() },
      { new: true }
    );

    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }

    return res.json({ message: 'Device pinged', lastSeen: device.lastSeen });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to ping device', error: error.message });
  }
};

module.exports = {
  registerDevice,
  getMyDevices,
  getAllDevices,
  updateDeviceStatus,
  deleteDevice,
  pingDevice,
};
