const mongoose = require('mongoose');

const scanLogSchema = new mongoose.Schema(
  {
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileHash: {
      type: String,
      required: true,
      uppercase: true,
    },
    result: {
      type: String,
      enum: ['clean', 'malicious'],
      required: true,
    },
    matchedSignature: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MalwareSignature',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ScanLog', scanLogSchema);
