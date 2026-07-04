const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema(
  {
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      required: true,
    },
    appName: {
      type: String,
      required: [true, 'App name is required'],
      trim: true,
    },
    permissions: [
      {
        type: String,
        enum: ['camera', 'location', 'contacts', 'storage', 'microphone'],
      },
    ],
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    grantedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AppPermission', permissionSchema);
