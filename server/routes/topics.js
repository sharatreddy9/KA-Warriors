const express = require('express');
const mongoose = require('mongoose');
const Topic = require('../models/Topic');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * GET /api/topics
 * Lists topics from the existing `topic` collection with optional search and status filter.
 */
router.get('/', async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const [topics, statusBuckets] = await Promise.all([
      Topic.find(filter)
        .populate('createdBy', 'name email role')
        .sort({ createdAt: -1, _id: -1 })
        .lean(),
      Topic.aggregate([
        { $group: { _id: { $toLower: { $ifNull: ['$status', 'active'] } }, count: { $sum: 1 } } },
      ]),
    ]);

    const counts = { total: 0, active: 0, draft: 0, archived: 0 };
    for (const bucket of statusBuckets) {
      counts.total += bucket.count;
      if (bucket._id === 'active' || bucket._id === 'draft' || bucket._id === 'archived') {
        counts[bucket._id] += bucket.count;
      }
    }

    return res.json({ topics, counts });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/topics/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid topic ID' });
    }

    const topic = await Topic.findById(req.params.id).populate('createdBy', 'name email role').lean();
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    return res.json({ topic });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/topics
 * Inserts a new document into the `topic` collection.
 */
router.post('/', async (req, res, next) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const status = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : 'active';

    if (!title) {
      return res.status(400).json({ message: 'Topic title is required' });
    }
    if (!Topic.ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Status must be active, draft, or archived' });
    }

    const created = await Topic.create({
      title,
      description,
      status,
      createdBy: req.user._id,
    });

    const populated = await Topic.findById(created._id).populate('createdBy', 'name email role').lean();
    return res.status(201).json({ topic: populated });
  } catch (err) {
    next(err);
  }
});

/**
 * Updates a topic document by ID. Shared by PATCH and PUT handlers.
 */
async function updateTopic(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid topic ID' });
    }

    const updates = {};
    if (req.body.title !== undefined) {
      const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
      if (!title) {
        return res.status(400).json({ message: 'Topic title cannot be empty' });
      }
      updates.title = title;
    }
    if (req.body.description !== undefined) {
      updates.description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    }
    if (req.body.status !== undefined) {
      const status = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
      if (!Topic.ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Status must be active, draft, or archived' });
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields provided to update' });
    }

    const topic = await Topic.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email role')
      .lean();

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    return res.json({ topic });
  } catch (err) {
    next(err);
  }
}

router.patch('/:id', updateTopic);
router.put('/:id', updateTopic);

/**
 * DELETE /api/topics/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid topic ID' });
    }

    const deleted = await Topic.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    return res.json({ message: 'Topic deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
