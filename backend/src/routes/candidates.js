const express = require('express');
const multer = require('multer');
const path = require('path');
const { uploadResume, updateProfile, getProfile } = require('../controllers/candidateController');
const { authenticate, requireCandidate } = require('../middleware/auth');
const settings = require('../config/settings');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `resume-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (settings.SUPPORTED_RESUME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: settings.MAX_RESUME_SIZE_MB * 1024 * 1024,
  },
});

// All routes require authentication and candidate role
router.use(authenticate, requireCandidate);

router.post('/resume', upload.single('resume'), uploadResume);
router.put('/profile', updateProfile);
router.get('/profile', getProfile);

module.exports = router;
