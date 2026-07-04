const express = require('express');
const multer = require('multer');
const { scanFile, getScanHistory } = require('../controllers/scanController');
const { protect } = require('../middleware/authMiddleware');

const upload = multer({ dest: 'uploads/tmp/' });
const router = express.Router();

router.post('/', protect, upload.single('file'), scanFile);
router.get('/history/:deviceId', protect, getScanHistory);

module.exports = router;
