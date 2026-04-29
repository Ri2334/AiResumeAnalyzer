const fs = require('fs');

/**
 * Utility service for text processing
 */
class TextService {
  /**
   * Parse PDF using pdfjs
   * @param {buffer} buffer - PDF file buffer
   * @returns {object} Parsed PDF with text
   */
  async parsePDF(buffer) {
    let pdfjs;
    try {
      pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    } catch (e) {
      pdfjs = await import('pdfjs-dist/build/pdf.mjs');
    }

    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
    const pdf = await loadingTask.promise;

    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((s) => s.str || '').join(' ') + '\n';
    }

    return { text, numPages: pdf.numPages };
  }

  /**
   * Clean and normalize extracted text
   * @param {string} text - Raw extracted text
   * @returns {string} Cleaned text
   */
  cleanText(text) {
    if (!text) return '';

    return text
      // Remove extra whitespace
      .replace(/\s+/g, ' ')
      // Remove special characters but keep common ones
      .replace(/[^\w\s\-.,@#&()]/g, '')
      // Trim
      .trim();
  }

  /**
   * Validate and process resume text
   * @param {string} text - Resume text
   * @returns {string} Processed text
   */
  validateAndProcessResume(text) {
    const cleaned = this.cleanText(text);

    if (cleaned.length < 100) {
      throw new Error('Resume text is too short. Please provide a valid resume.');
    }

    if (cleaned.length > 50000) {
      // Truncate very long resumes
      return cleaned.substring(0, 50000);
    }

    return cleaned;
  }

  /**
   * Validate job description
   * @param {string} text - Job description text
   * @returns {string} Processed text
   */
  validateAndProcessJD(text) {
    if (!text || text.trim().length === 0) {
      throw new Error('Job description is empty.');
    }

    const cleaned = this.cleanText(text);

    if (cleaned.length < 20) {
      throw new Error('Job description is too short. Please provide at least 20 characters.');
    }

    if (cleaned.length > 30000) {
      return cleaned.substring(0, 30000);
    }

    return cleaned;
  }
}

module.exports = new TextService();
