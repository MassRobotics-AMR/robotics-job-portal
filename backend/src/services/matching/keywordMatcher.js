/**
 * Keyword-based matching implementation
 * Scores resumes based on keyword frequency matching
 */

const score = (resumeText, searchTerms) => {
  if (!resumeText || !searchTerms || searchTerms.length === 0) {
    return 0;
  }

  const normalizedText = resumeText.toLowerCase();
  let matchCount = 0;

  for (const term of searchTerms) {
    const normalizedTerm = term.toLowerCase().trim();
    if (!normalizedTerm) continue;

    // Count occurrences of this term
    const regex = new RegExp(normalizedTerm, 'gi');
    const matches = normalizedText.match(regex);
    if (matches) {
      matchCount += matches.length;
    }
  }

  // Calculate score as percentage (capped at 100)
  // Score increases with more keyword matches
  const baseScore = (matchCount / searchTerms.length) * 50;
  return Math.min(Math.round(baseScore), 100);
};

const rank = (candidates, searchTerms) => {
  if (!searchTerms || searchTerms.length === 0) {
    // No search terms, return candidates without scoring
    return candidates.map(c => ({ ...c, matchScore: null }));
  }

  const scoredCandidates = candidates.map(candidate => {
    const matchScore = score(candidate.resumeExtractedText || '', searchTerms);
    return { ...candidate, matchScore };
  });

  // Sort by score descending
  return scoredCandidates.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
};

module.exports = {
  score,
  rank,
};
