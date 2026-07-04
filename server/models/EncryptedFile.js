const mongoose = require('mongoose');

const encryptedFileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    encryptedPath: {
      type: String,
      required: true,
    },
    iv: {
      type: String,
      required: true,
    },
    algorithm: {
      type: String,
      default: 'aes-256-cbc',
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EncryptedFile', encryptedFileSchema);
