const fetch = require('node-fetch');
const config = require('./config');

/**
 * AI Service abstraction layer
 * Supports Gemini and OpenRouter providers
 */
class AIService {
  constructor() {
    this.provider = config.CURRENT_PROVIDER;
  }

  /**
   * Analyze resume with structured JSON output
   * @param {string} resumeText - Extracted text from resume
   * @returns {object} Structured analysis
   */
  async analyzeResume(resumeText) {
    const prompt = `Analyze the following resume and provide structured feedback in valid JSON format (no markdown, pure JSON only).

Resume:
${resumeText}

Return ONLY valid JSON matching this exact structure (no additional text):
{
  "score": <number 0-100>,
  "strengths": [<array of 3-5 bullet point strengths>],
  "weaknesses": [<array of 2-4 areas for improvement>],
  "missing_skills": [<array of 3-5 important missing skills>],
  "suggested_roles": [<array of 3-5 job titles well-suited for this profile>],
  "improvements": [
    {
      "original": "<weak section from resume>",
      "improved": "<suggested improvement>"
    }
  ]
}`;

    return await this._callAPI(prompt, 'resume');
  }

  /**
   * Match resume against job description
   * @param {string} resumeText - Extracted resume text
   * @param {string} jobDescription - Job description text
   * @returns {object} ATS matching results
   */
  async matchATS(resumeText, jobDescription) {
    const prompt = `You are an ATS (Applicant Tracking System) analyzer. Compare the resume against the job description and provide matching analysis in valid JSON format.

Resume:
${resumeText}

Job Description:
${jobDescription}

Return ONLY valid JSON matching this exact structure (no additional text):
{
  "match_score": <number 0-100>,
  "matched_keywords": [<keywords found in both resume and JD>],
  "missing_keywords": [<important keywords from JD not in resume>],
  "analysis": "<2-3 sentence summary of fit>",
  "recommendations": [<array of 2-4 suggestions to improve resume for this role>]
}`;

    return await this._callAPI(prompt, 'ats');
  }

  /**
   * Internal method to call AI API
   * @private
   */
  async _callAPI(prompt, analysisType = 'resume') {
    if (this.provider === config.API_PROVIDERS.GEMINI) {
      return await this._callGemini(prompt, analysisType);
    } else if (this.provider === config.API_PROVIDERS.OPENROUTER) {
      return await this._callOpenRouter(prompt, analysisType);
    }
    throw new Error(`Unsupported AI provider: ${this.provider}`);
  }

  /**
   * Call Gemini API
   * @private
   */
  async _callGemini(prompt, analysisType) {
    const models = [
      'gemini-2.5-flash',
      'gemini-2.5-pro',
      'gemini-2.0-flash',
      'gemini-1.5-flash',
    ];

    for (const model of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${config.GEMINI_API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
            },
          }),
          timeout: config.API_TIMEOUT,
        });

        const textBody = await response.text();
        let json;
        try {
          json = textBody ? JSON.parse(textBody) : {};
        } catch (e) {
          json = { parseError: e.message };
        }

        if (response.ok && !json.error) {
          const aiResponse = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (aiResponse) {
            return this._parseJSONResponse(aiResponse, analysisType);
          }
        } else if (json.error?.message) {
          console.error(`Gemini model ${model} error:`, json.error.message);
        }
      } catch (e) {
        console.error(`Gemini model ${model} failed:`, e.message);
      }
    }

    throw new Error('All Gemini models failed or returned errors');
  }

  /**
   * Call OpenRouter API
   * @private
   */
  async _callOpenRouter(prompt, analysisType) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'openrouter/auto',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
        }),
        timeout: config.API_TIMEOUT,
      });

      const json = await response.json();

      if (response.ok && json.choices?.[0]?.message?.content) {
        const aiResponse = json.choices[0].message.content;
        return this._parseJSONResponse(aiResponse, analysisType);
      }

      throw new Error(json.error?.message || 'OpenRouter API error');
    } catch (e) {
      console.error('OpenRouter API failed:', e.message);
      throw new Error(`OpenRouter error: ${e.message}`);
    }
  }

  /**
   * Parse and validate JSON response from AI
   * @private
   */
  _parseJSONResponse(responseText, analysisType = 'resume') {
    // Extract JSON from response (in case there's extra text)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in AI response');
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);

      if (analysisType === 'ats') {
        if (typeof parsed.match_score === 'undefined') {
          throw new Error('Missing ATS match score in AI response');
        }

        return {
          success: true,
          data: {
            match_score: Math.min(100, Math.max(0, Number(parsed.match_score) || 0)),
            matched_keywords: Array.isArray(parsed.matched_keywords) ? parsed.matched_keywords : [],
            missing_keywords: Array.isArray(parsed.missing_keywords) ? parsed.missing_keywords : [],
            analysis: typeof parsed.analysis === 'string' ? parsed.analysis : '',
            recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
          },
        };
      }

      if (typeof parsed.score === 'undefined' || !Array.isArray(parsed.strengths) || !Array.isArray(parsed.weaknesses)) {
        throw new Error('Missing required resume fields in AI response');
      }

      return {
        success: true,
        data: {
          score: Math.min(100, Math.max(0, parsed.score)),
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
          weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
          missing_skills: Array.isArray(parsed.missing_skills) ? parsed.missing_skills : [],
          suggested_roles: Array.isArray(parsed.suggested_roles) ? parsed.suggested_roles : [],
          improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
        },
      };
    } catch (e) {
      throw new Error(`Failed to parse AI response: ${e.message}`);
    }
  }
}

module.exports = new AIService();
