const fs = require('fs');
const path = require('path');
const EncryptedFile = require('../models/EncryptedFile');
const { encryptFile, decryptFile } = require('../utils/cryptoHelper');
const logActivity = require('../utils/logActivity');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads', 'vault');

const ensureDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

const uploadAndEncrypt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    ensureDir();

    const fileBuffer = fs.readFileSync(req.file.path);
    const { encryptedBuffer, iv } = encryptFile(fileBuffer);

    const encryptedFileName = `${Date.now()}-${req.file.originalname}.enc`;
    const encryptedPath = path.join(UPLOADS_DIR, encryptedFileName);
    fs.writeFileSync(encryptedPath, encryptedBuffer);

    fs.unlinkSync(req.file.path);

    const record = await EncryptedFile.create({
      user: req.user._id,
      originalName: req.file.originalname,
      encryptedPath,
      iv,
      algorithm: 'aes-256-cbc',
      mimeType: req.file.mimetype,
    });

    await logActivity({
      user: req.user._id,
      eventType: 'file_encrypted',
      description: `File encrypted: ${req.file.originalname}`,
      metadata: { fileId: record._id, originalName: req.file.originalname },
    });

    return res.status(201).json({
      id: record._id,
      originalName: record.originalName,
      algorithm: record.algorithm,
      uploadedAt: record.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Encryption failed', error: error.message });
  }
};

const listMyFiles = async (req, res) => {
  try {
    const files = await EncryptedFile.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(files);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to list files', error: error.message });
  }
};

const downloadAndDecrypt = async (req, res) => {
  try {
    const file = await EncryptedFile.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this file' });
    }

    if (!fs.existsSync(file.encryptedPath)) {
      return res.status(404).json({ message: 'Encrypted file not found on disk' });
    }

    const encryptedBuffer = fs.readFileSync(file.encryptedPath);
    const decryptedBuffer = decryptFile(encryptedBuffer, file.iv);

    await logActivity({
      user: req.user._id,
      eventType: 'file_decrypted',
      description: `File decrypted: ${file.originalName}`,
    });

    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    return res.send(decryptedBuffer);
  } catch (error) {
    return res.status(500).json({ message: 'Decryption failed', error: error.message });
  }
};

const deleteFile = async (req, res) => {
  try {
    const file = await EncryptedFile.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this file' });
    }

    if (fs.existsSync(file.encryptedPath)) {
      fs.unlinkSync(file.encryptedPath);
    }

    await file.deleteOne();
    return res.json({ message: 'File deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete file', error: error.message });
  }
};

module.exports = { uploadAndEncrypt, listMyFiles, downloadAndDecrypt, deleteFile };
