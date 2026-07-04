const express = require('express');
const {
  registerDevice,
  getMyDevices,
  getAllDevices,
  updateDeviceStatus,
  deleteDevice,
  pingDevice,
} = require('../controllers/deviceController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, registerDevice);
router.get('/my-devices', protect, getMyDevices);
router.get('/', protect, adminOnly, getAllDevices);
router.patch('/:id/status', protect, adminOnly, updateDeviceStatus);
router.delete('/:id', protect, deleteDevice);
router.post('/:id/ping', protect, pingDevice);

module.exports = router;
