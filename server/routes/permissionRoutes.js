const express = require('express');
const {
  addPermission,
  getPermissionsByDevice,
  updatePermission,
  deletePermission,
} = require('../controllers/permissionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, addPermission);
router.get('/device/:deviceId', protect, getPermissionsByDevice);
router.patch('/:id', protect, updatePermission);
router.delete('/:id', protect, deletePermission);

module.exports = router;
