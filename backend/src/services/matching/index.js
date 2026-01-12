/**
 * Matching Service Factory
 * Provides a pluggable interface for different matching algorithms
 *
 * All matchers must implement:
 * - score(resumeText, searchTerms) => number (0-100)
 * - rank(candidates, searchTerms) => sorted candidates with matchScore
 */

const keywordMatcher = require('./keywordMatcher');

// Registry of available matchers
const matchers = {
  keyword: keywordMatcher,
  // Future implementations:
  // semantic: require('./semanticMatcher'),
  // ml: require('./mlMatcher'),
};

// Default matcher type
const DEFAULT_MATCHER = 'keyword';

const createMatcher = (type = DEFAULT_MATCHER) => {
  const matcher = matchers[type];
  if (!matcher) {
    console.warn(`Matcher type '${type}' not found, falling back to default`);
    return matchers[DEFAULT_MATCHER];
  }
  return matcher;
};

const getAvailableMatchers = () => Object.keys(matchers);

module.exports = {
  createMatcher,
  getAvailableMatchers,
};
