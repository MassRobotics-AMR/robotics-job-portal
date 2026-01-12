const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const settings = require('../config/settings');

const prisma = new PrismaClient();

const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with candidate profile
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        userType: 'CANDIDATE',
        candidateProfile: {
          create: {
            firstName,
            lastName,
          },
        },
      },
      include: {
        candidateProfile: true,
      },
    });

    // Generate token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: settings.JWT_EXPIRY }
    );

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        userType: user.userType,
        profile: user.candidateProfile,
      },
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password, companyName } = req.body;
    const identifier = email || companyName;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Credentials are required' });
    }

    let user;

    // Check if logging in with company name (no @ symbol) or email
    if (companyName || !identifier.includes('@')) {
      // Login by company name
      const company = await prisma.company.findFirst({
        where: {
          name: {
            equals: identifier,
            mode: 'insensitive',
          },
        },
        include: {
          user: true,
        },
      });

      if (company) {
        user = await prisma.user.findUnique({
          where: { id: company.user.id },
          include: {
            candidateProfile: {
              include: {
                preferredCompanies: {
                  include: {
                    company: true,
                  },
                },
              },
            },
            company: true,
          },
        });
      }
    } else {
      // Login by email
      user = await prisma.user.findUnique({
        where: { email: identifier },
        include: {
          candidateProfile: {
            include: {
              preferredCompanies: {
                include: {
                  company: true,
                },
              },
            },
          },
          company: true,
        },
      });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: settings.JWT_EXPIRY }
    );

    const profile = user.userType === 'CANDIDATE' ? user.candidateProfile : user.company;

    res.json({
      user: {
        id: user.id,
        email: user.email,
        userType: user.userType,
        profile,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        candidateProfile: {
          include: {
            preferredCompanies: {
              include: {
                company: true,
              },
            },
          },
        },
        company: true,
      },
    });

    const profile = user.userType === 'CANDIDATE' ? user.candidateProfile : user.company;

    res.json({
      id: user.id,
      email: user.email,
      userType: user.userType,
      profile,
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Failed to get user info' });
  }
};

module.exports = {
  register,
  login,
  getMe,
};
