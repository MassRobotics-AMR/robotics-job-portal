const { PrismaClient } = require('@prisma/client');
const { createMatcher } = require('../services/matching');
const settings = require('../config/settings');

const prisma = new PrismaClient();

const getAllCompanies = async (req, res) => {
  try {
    const companies = await prisma.company.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        website: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    res.json(companies);
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ error: 'Failed to get companies' });
  }
};

const searchCandidates = async (req, res) => {
  try {
    const { company } = req.user;
    if (!company) {
      return res.status(400).json({ error: 'Company profile not found' });
    }

    const {
      page = 1,
      keywords,
      positionType,
      workMode,
      preferredLocation,
      fromDate,
      interestedInUs,
    } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const skip = (pageNum - 1) * settings.RESULTS_PER_PAGE;

    // Build filter conditions
    const where = {
      resumeFilePath: { not: null }, // Only candidates with uploaded resumes
    };

    if (positionType) {
      where.positionType = positionType;
    }

    if (workMode) {
      // Include candidates with the specified workMode OR null (batch uploads match any)
      where.OR = [
        ...(where.OR || []),
        { workMode: workMode },
        { workMode: null },
      ];
    }

    if (preferredLocation) {
      // Include candidates with matching location OR null (batch uploads match any)
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { preferredLocation: { contains: preferredLocation, mode: 'insensitive' } },
            { preferredLocation: null },
          ],
        },
      ];
    }

    if (fromDate) {
      where.resumeUploadedAt = {
        gte: new Date(fromDate),
      };
    }

    // Filter by candidates interested in this company
    if (interestedInUs === 'true') {
      where.preferredCompanies = {
        some: {
          companyId: company.id,
        },
      };
    }

    // Get total count for pagination
    const totalCount = await prisma.candidateProfile.count({ where });

    // Get candidates
    let candidates = await prisma.candidateProfile.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            createdAt: true,
          },
        },
        preferredCompanies: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        resumeUploadedAt: 'desc',
      },
    });

    // Apply keyword matching if keywords provided
    if (keywords) {
      const searchTerms = keywords.split(',').map(k => k.trim()).filter(k => k);
      if (searchTerms.length > 0) {
        const matcher = createMatcher('keyword');
        candidates = matcher.rank(candidates, searchTerms);
      }
    }

    // Apply pagination after scoring
    const paginatedCandidates = candidates.slice(skip, skip + settings.RESULTS_PER_PAGE);

    // Check if each candidate is interested in this company
    const results = paginatedCandidates.map(candidate => {
      const isInterestedInUs = candidate.preferredCompanies.some(
        pref => pref.companyId === company.id
      );

      return {
        id: candidate.id,
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        positionType: candidate.positionType,
        preferredLocation: candidate.preferredLocation,
        workMode: candidate.workMode,
        resumeUploadedAt: candidate.resumeUploadedAt,
        matchScore: candidate.matchScore,
        isInterestedInUs,
        preferredCompanies: candidate.preferredCompanies.map(p => ({
          id: p.company.id,
          name: p.company.name,
        })),
      };
    });

    const totalPages = Math.ceil(totalCount / settings.RESULTS_PER_PAGE);

    res.json({
      candidates: results,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1,
      },
    });
  } catch (error) {
    console.error('Search candidates error:', error);
    res.status(500).json({ error: 'Failed to search candidates' });
  }
};

module.exports = {
  getAllCompanies,
  searchCandidates,
};
