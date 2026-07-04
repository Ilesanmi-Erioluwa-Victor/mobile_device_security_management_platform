const express = require('express');
const { getActivityLog } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getActivityLog);

module.exports = router;
