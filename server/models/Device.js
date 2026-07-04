const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema(
  {
    deviceName: {
      type: String,
      required: [true, 'Device name is required'],
      trim: true,
    },
    deviceType: {
      type: String,
      enum: ['Android', 'iOS'],
      required: [true, 'Device type is required'],
    },
    deviceIdentifier: {
      type: String,
      unique: true,
      sparse: true,
    },
    osVersion: {
      type: String,
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'flagged', 'quarantined'],
      default: 'active',
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Device', deviceSchema);
