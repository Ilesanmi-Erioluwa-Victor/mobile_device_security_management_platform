const express = require('express');
const multer = require('multer');
const {
  uploadAndEncrypt,
  listMyFiles,
  downloadAndDecrypt,
  deleteFile,
} = require('../controllers/vaultController');
const { protect } = require('../middleware/authMiddleware');

const upload = multer({ dest: 'uploads/tmp/' });
const router = express.Router();

router.post('/upload', protect, upload.single('file'), uploadAndEncrypt);
router.get('/', protect, listMyFiles);
router.get('/:id/download', protect, downloadAndDecrypt);
router.delete('/:id', protect, deleteFile);

module.exports = router;
