const mongoose = require('mongoose');

const ALLOWED_STATUSES = ['active', 'draft', 'archived'];

/**
 * Schema mapped to the existing `topic` collection (singular) in `ghost_paper`.
 * `createdBy` is optional so existing records without an owner remain accessible.
 */
const topicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Topic title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      default: 'active',
      trim: true,
      lowercase: true,
      enum: {
        values: ALLOWED_STATUSES,
        message: 'Status must be active, draft, or archived',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
  },
  {
    collection: 'topic',
    timestamps: true,
  }
);

module.exports = mongoose.model('Topic', topicSchema);
module.exports.ALLOWED_STATUSES = ALLOWED_STATUSES;
