const { PrismaClient } = require('@prisma/client');
const { extractTextFromPdf } = require('../services/pdfService');
const settings = require('../config/settings');

const prisma = new PrismaClient();

const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { candidateProfile } = req.user;
    if (!candidateProfile) {
      return res.status(400).json({ error: 'Candidate profile not found' });
    }

    // Extract text from PDF
    const extractedText = await extractTextFromPdf(req.file.path);

    // Update candidate profile with resume info
    const updated = await prisma.candidateProfile.update({
      where: { id: candidateProfile.id },
      data: {
        resumeFilePath: req.file.path,
        resumeOriginalName: req.file.originalname,
        resumeExtractedText: extractedText,
        resumeUploadedAt: new Date(),
      },
    });

    res.json({
      message: 'Resume uploaded successfully',
      resume: {
        originalName: updated.resumeOriginalName,
        uploadedAt: updated.resumeUploadedAt,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload resume' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { candidateProfile } = req.user;
    if (!candidateProfile) {
      return res.status(400).json({ error: 'Candidate profile not found' });
    }

    const {
      firstName,
      lastName,
      positionType,
      preferredLocation,
      workMode,
      preferredCompanyIds,
    } = req.body;

    // Validate preferredCompanyIds count
    if (preferredCompanyIds && preferredCompanyIds.length > settings.MAX_PREFERRED_COMPANIES) {
      return res.status(400).json({
        error: `Maximum ${settings.MAX_PREFERRED_COMPANIES} preferred companies allowed`,
      });
    }

    // Update basic profile info
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (positionType !== undefined) updateData.positionType = positionType;
    if (preferredLocation !== undefined) updateData.preferredLocation = preferredLocation;
    if (workMode !== undefined) updateData.workMode = workMode;

    const updated = await prisma.candidateProfile.update({
      where: { id: candidateProfile.id },
      data: updateData,
    });

    // Update preferred companies if provided
    if (preferredCompanyIds !== undefined) {
      // Delete existing preferences
      await prisma.candidateCompanyPreference.deleteMany({
        where: { candidateId: candidateProfile.id },
      });

      // Create new preferences
      if (preferredCompanyIds.length > 0) {
        await prisma.candidateCompanyPreference.createMany({
          data: preferredCompanyIds.map(companyId => ({
            candidateId: candidateProfile.id,
            companyId,
          })),
        });
      }
    }

    // Fetch updated profile with preferences
    const profile = await prisma.candidateProfile.findUnique({
      where: { id: candidateProfile.id },
      include: {
        preferredCompanies: {
          include: {
            company: true,
          },
        },
      },
    });

    res.json(profile);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

const getProfile = async (req, res) => {
  try {
    const { candidateProfile } = req.user;
    if (!candidateProfile) {
      return res.status(400).json({ error: 'Candidate profile not found' });
    }

    const profile = await prisma.candidateProfile.findUnique({
      where: { id: candidateProfile.id },
      include: {
        preferredCompanies: {
          include: {
            company: true,
          },
        },
      },
    });

    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

module.exports = {
  uploadResume,
  updateProfile,
  getProfile,
};
