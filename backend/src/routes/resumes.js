const express = require('express');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireCompany } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get resume for preview (company only)
router.get('/:candidateId/preview', authenticate, requireCompany, async (req, res) => {
  try {
    const { candidateId } = req.params;

    const candidate = await prisma.candidateProfile.findUnique({
      where: { id: candidateId },
    });

    if (!candidate || !candidate.resumeFilePath) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const filePath = path.resolve(candidate.resumeFilePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Resume file not found' });
    }

    res.contentType('application/pdf');
    res.sendFile(filePath);
  } catch (error) {
    console.error('Preview error:', error);
    res.status(500).json({ error: 'Failed to preview resume' });
  }
});

// Download resume (company only)
router.get('/:candidateId/download', authenticate, requireCompany, async (req, res) => {
  try {
    const { candidateId } = req.params;

    const candidate = await prisma.candidateProfile.findUnique({
      where: { id: candidateId },
    });

    if (!candidate || !candidate.resumeFilePath) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const filePath = path.resolve(candidate.resumeFilePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Resume file not found' });
    }

    const filename = candidate.resumeOriginalName || `resume-${candidate.firstName}-${candidate.lastName}.pdf`;
    res.download(filePath, filename);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Failed to download resume' });
  }
});

module.exports = router;
