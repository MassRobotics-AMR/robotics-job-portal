module.exports = {
  // Candidate preferences
  MAX_PREFERRED_COMPANIES: 5,

  // Batch upload
  BATCH_UPLOAD_PASSWORD: process.env.BATCH_UPLOAD_PASSWORD || 'batchupload123',

  // Pagination
  RESULTS_PER_PAGE: 10,

  // Authentication
  JWT_EXPIRY: '7d',

  // File uploads
  MAX_RESUME_SIZE_MB: 10,
  SUPPORTED_RESUME_TYPES: ['application/pdf'],
  UPLOAD_DIR: 'uploads',

  // Position types
  POSITION_TYPES: ['INTERNSHIP', 'FULLTIME'],

  // Work modes
  WORK_MODES: ['ONSITE', 'REMOTE', 'HYBRID'],
};
