const express = require('express');
const { getMyAlerts, markAsRead } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getMyAlerts);
router.patch('/:id/read', protect, markAsRead);

module.exports = router;
