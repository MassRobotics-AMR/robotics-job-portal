const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { extractTextFromPdf } = require('../services/pdfService');
const settings = require('../config/settings');

const router = express.Router();
const prisma = new PrismaClient();

// Configure multer for batch uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', '..', settings.UPLOAD_DIR);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    cb(null, `batch-resume-${uniqueSuffix}.pdf`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: settings.MAX_RESUME_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

// Verify batch password middleware
const verifyBatchPassword = (req, res, next) => {
  const { password } = req.body;
  if (password !== settings.BATCH_UPLOAD_PASSWORD) {
    return res.status(401).json({ error: 'Invalid batch upload password' });
  }
  next();
};

// Batch upload endpoint
router.post('/upload', upload.array('resumes', 500), verifyBatchPassword, async (req, res) => {
  try {
    const { positionType } = req.body;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    if (!positionType || !['FULLTIME', 'INTERNSHIP'].includes(positionType)) {
      return res.status(400).json({ error: 'Invalid position type' });
    }

    const results = {
      success: [],
      failed: [],
    };

    for (const file of files) {
      try {
        // Extract text from PDF
        let extractedText = '';
        try {
          extractedText = await extractTextFromPdf(file.path);
        } catch (pdfError) {
          console.error(`Failed to extract text from ${file.originalname}:`, pdfError);
          extractedText = '';
        }

        // Try to extract name from filename (remove .pdf extension)
        const baseName = file.originalname.replace(/\.pdf$/i, '');
        const nameParts = baseName.split(/[\s_-]+/);
        const firstName = nameParts[0] || 'Batch';
        const lastName = nameParts.slice(1).join(' ') || `Candidate-${Date.now()}`;

        // Generate unique email for dummy user
        const uniqueId = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
        const dummyEmail = `batch-${uniqueId}@batch.massrobotics.org`;

        // Create dummy user and candidate profile in transaction
        const user = await prisma.user.create({
          data: {
            email: dummyEmail,
            password: 'batch-upload-no-login', // Not a real password hash
            userType: 'CANDIDATE',
            candidateProfile: {
              create: {
                firstName,
                lastName,
                positionType,
                workMode: null, // null will match any search
                preferredLocation: null, // null will match any search
                resumeFilePath: file.path,
                resumeOriginalName: file.originalname,
                resumeExtractedText: extractedText,
                resumeUploadedAt: new Date(),
              },
            },
          },
          include: {
            candidateProfile: true,
          },
        });

        results.success.push({
          filename: file.originalname,
          candidateId: user.candidateProfile.id,
          name: `${firstName} ${lastName}`,
        });
      } catch (fileError) {
        console.error(`Failed to process ${file.originalname}:`, fileError);
        results.failed.push({
          filename: file.originalname,
          error: fileError.message,
        });
        // Clean up file if processing failed
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }

    res.json({
      message: `Processed ${files.length} files`,
      successCount: results.success.length,
      failedCount: results.failed.length,
      results,
    });
  } catch (error) {
    console.error('Batch upload error:', error);
    res.status(500).json({ error: 'Failed to process batch upload' });
  }
});

// Verify password endpoint (for frontend validation)
router.post('/verify-password', (req, res) => {
  const { password } = req.body;
  if (password === settings.BATCH_UPLOAD_PASSWORD) {
    res.json({ valid: true });
  } else {
    res.status(401).json({ valid: false, error: 'Invalid password' });
  }
});

module.exports = router;
