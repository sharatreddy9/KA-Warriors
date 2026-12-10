
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');

const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const Paper = require('../models/Paper');

router.use(requireAuth);

const runPython = promisify(execFile);

const upload = multer({
  dest: path.join(os.tmpdir(), 'ghost-paper-uploads'),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const SECURITY_DIR = path.resolve(__dirname, '../../security');
const PYTHON = process.env.PYTHON_PATH || 'python';

router.post('/encrypt', upload.single('paper'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: 'Please upload a paper.'
    });
  }

  const encryptedDir = path.join(__dirname, '../secure-storage');

  const encryptedPath = path.join(
    encryptedDir,
    `${crypto.randomUUID()}.enc`
  );

  try {
    fs.mkdirSync(encryptedDir, { recursive: true });

    const { stdout } = await runPython(
      PYTHON,
      [
        path.join(SECURITY_DIR, 'security_bridge.py'),
        'encrypt',
        req.file.path,
        encryptedPath
      ],
      { timeout: 30000, windowsHide: true }
    );

    const result = JSON.parse(stdout.trim());

    if (!result.success) {
      throw new Error(result.message || 'Encryption failed');
    }

    // Save paper details and uploader identity.
    const paper = await Paper.create({
      originalName: path.basename(req.file.originalname),
      uploadedBy: req.user._id,
      encryptedPath: encryptedPath,
      sha256: result.sha256,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      encrypted: true
    });

    return res.status(201).json({
      message: 'Paper encrypted and saved successfully.',
      paperId: paper._id,
      sha256: paper.sha256,
      encrypted: paper.encrypted,
      uploadedBy: paper.uploadedBy
    });

  } catch (error) {
    // Remove encrypted file if encryption or database saving fails.
    if (fs.existsSync(encryptedPath)) {
      fs.unlinkSync(encryptedPath);
    }

    console.error('Paper encryption failed:', error.message);

    return res.status(500).json({
      message: 'Paper encryption failed. Check the server configuration.'
    });

  } finally {
    // Remove temporary unencrypted upload.
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  }
});


// List papers the logged-in user is allowed to access.
router.get('/', async (req, res) => {
  try {
    const filter = req.user.role === 'admin'
      ? {}
      : { uploadedBy: req.user._id };

    const papers = await Paper.find(filter)
      .select('-encryptedPath')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      count: papers.length,
      papers
    });
  } catch (error) {
    console.error('Paper access error:', error.message);
    return res.status(500).json({
      message: 'Unable to retrieve papers.'
    });
  }
});

module.exports = router;