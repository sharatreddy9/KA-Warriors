
const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    encryptedPath: {
      type: String,
      required: true,
      select: false,
    },

    sha256: {
      type: String,
      required: true,
      lowercase: true,
      match: /^[a-f0-9]{64}$/,
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1,
      max: 10 * 1024 * 1024,
    },

    mimeType: {
      type: String,
      required: true,
      default: 'application/octet-stream',
    },

    encrypted: {
      type: Boolean,
      required: true,
      default: false,
    },

    encryptionAlgorithm: {
      type: String,
      enum: ['AES-256-GCM'],
      default: 'AES-256-GCM',
    },

    keyReference: {
      type: String,
      select: false,
    },

    status: {
      type: String,
      enum: [
        'uploaded',
        'encrypted',
        'pending_approval',
        'approved',
        'scheduled',
        'released',
        'revoked'
      ],
      default: 'uploaded',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Paper', paperSchema);
