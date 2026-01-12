const express = require('express');
const { getAllCompanies, searchCandidates } = require('../controllers/companyController');
const { authenticate, requireCompany } = require('../middleware/auth');

const router = express.Router();

// Public route - get all companies (for candidate company selection)
router.get('/', getAllCompanies);

// Protected routes - company only
router.get('/candidates', authenticate, requireCompany, searchCandidates);

module.exports = router;
