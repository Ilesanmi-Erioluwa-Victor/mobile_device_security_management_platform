const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const ScanLog = require('../models/ScanLog');
const MalwareSignature = require('../models/MalwareSignature');
const Alert = require('../models/Alert');
const logActivity = require('../utils/logActivity');

const scanFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { device } = req.body;
    if (!device) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Device ID is required' });
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex').toUpperCase();

    const matchedSignature = await MalwareSignature.findOne({ fileHash });

    const result = matchedSignature ? 'malicious' : 'clean';

    const scanLog = await ScanLog.create({
      device,
      fileName: req.file.originalname,
      fileHash,
      result,
      matchedSignature: matchedSignature?._id || null,
    });

    fs.unlinkSync(req.file.path);

    await logActivity({
      user: req.user._id,
      device,
      eventType: matchedSignature ? 'malware_detected' : 'file_scan',
      description: matchedSignature
        ? `Malware detected in ${req.file.originalname}: ${matchedSignature.threatName}`
        : `File scanned: ${req.file.originalname} (clean)`,
      metadata: { fileName: req.file.originalname, fileHash, result },
    });

    if (matchedSignature) {
      await Alert.create({
        device,
        type: 'malware_detected',
        severity: matchedSignature.severity,
        message: `${matchedSignature.threatName} detected in "${req.file.originalname}" (hash: ${fileHash.slice(0, 16)}...)`,
      });
    }

    return res.status(201).json({
      scanLog,
      threat: matchedSignature
        ? { name: matchedSignature.threatName, severity: matchedSignature.severity }
        : null,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Scan failed', error: error.message });
  }
};

const getScanHistory = async (req, res) => {
  try {
    const logs = await ScanLog.find({ device: req.params.deviceId })
      .populate('matchedSignature', 'threatName severity')
      .sort({ createdAt: -1 });
    return res.json(logs);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch scan history', error: error.message });
  }
};

module.exports = { scanFile, getScanHistory };
