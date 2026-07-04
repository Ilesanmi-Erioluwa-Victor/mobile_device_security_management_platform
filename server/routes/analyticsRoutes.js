const express = require('express');
const {
  getDeviceStats,
  getAlertStats,
  getScanStats,
  getTopRiskyApps,
} = require('../controllers/analyticsController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/devices', protect, adminOnly, getDeviceStats);
router.get('/alerts', protect, adminOnly, getAlertStats);
router.get('/scans', protect, adminOnly, getScanStats);
router.get('/risky-apps', protect, adminOnly, getTopRiskyApps);

module.exports = router;
