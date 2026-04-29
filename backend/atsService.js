/**
 * ATS (Applicant Tracking System) matching service
 * Handles keyword extraction and matching between resume and job description
 */
class ATSService {
  /**
   * Extract keywords from text
   * @param {string} text - Text to extract keywords from
   * @returns {array} Array of keywords
   */
  extractKeywords(text) {
    if (!text) return [];
    
    // Convert to lowercase and split
    const words = text.toLowerCase().split(/[\s,.\-;:()]+/);
    
    // Filter out common stop words and short words
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
      'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these',
      'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which',
      'who', 'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both',
      'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
      'only', 'same', 'so', 'than', 'too', 'very', 'as', 'if', 'just',
    ]);
    
    return words
      .filter(word => word.length > 2 && !stopWords.has(word))
      .filter((word, index, self) => self.indexOf(word) === index); // unique
  }

  /**
   * Calculate match score between resume and job description
   * @param {string} resumeText - Resume text
   * @param {string} jobDescription - Job description text
   * @returns {object} Match results with score and keywords
   */
  calculateMatch(resumeText, jobDescription) {
    const resumeKeywords = new Set(this.extractKeywords(resumeText));
    const jdKeywords = this.extractKeywords(jobDescription);

    // Find matched and missing keywords
    const matchedKeywords = jdKeywords.filter(kw => resumeKeywords.has(kw));
    const missingKeywords = jdKeywords.filter(kw => !resumeKeywords.has(kw));

    // Calculate match score
    const matchScore = jdKeywords.length > 0
      ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
      : 0;

    return {
      match_score: Math.min(100, matchScore),
      matched_keywords: matchedKeywords.slice(0, 15), // Top 15
      missing_keywords: missingKeywords.slice(0, 15), // Top 15
      total_jd_keywords: jdKeywords.length,
      matched_count: matchedKeywords.length,
    };
  }
}

module.exports = new ATSService();
