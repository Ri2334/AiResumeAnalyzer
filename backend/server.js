const express = require('express');
const multer = require('multer');
const cors = require('cors');
require('dotenv').config();

const config = require('./config');
const aiService = require('./aiService');
const atsService = require('./atsService');
const textService = require('./textService');

const app = express();
const upload = multer({ limits: { fileSize: config.MAX_RESUME_SIZE } });

function buildFallbackResumeAnalysis(resumeText) {
  const keywords = atsService.extractKeywords(resumeText);
  const topKeywords = keywords.slice(0, 10);

  const hasContact = /(@|linkedin|github|phone|mobile|email)/i.test(resumeText);
  const hasExperience = /(experience|work|employment|intern)/i.test(resumeText);
  const hasEducation = /(education|bachelor|master|degree|university|college)/i.test(resumeText);
  const hasSkills = /(skills|technologies|tools|languages)/i.test(resumeText);

  const sectionCount = [hasContact, hasExperience, hasEducation, hasSkills].filter(Boolean).length;
  const lengthScore = Math.min(40, Math.round(resumeText.length / 250));
  const structureScore = sectionCount * 12;
  const keywordScore = Math.min(12, topKeywords.length);
  const score = Math.max(35, Math.min(85, lengthScore + structureScore + keywordScore));

  const strengths = [
    hasExperience ? 'Contains work experience related content.' : 'Resume includes concise content blocks.',
    hasSkills ? 'Skills and tools are mentioned.' : 'Keyword coverage can be improved with a dedicated skills section.',
    hasEducation ? 'Education details are present.' : 'Add education details for better recruiter context.',
  ];

  const weaknesses = [
    hasContact ? 'Contact details appear to be present.' : 'Contact details are unclear or missing.',
    topKeywords.length >= 8 ? 'Keyword coverage is moderate.' : 'Resume has limited keyword density for ATS screening.',
    'Use more measurable achievements (numbers, impact, outcomes).',
  ];

  const missingSkills = topKeywords.slice(0, 5);

  return {
    success: true,
    data: {
      score,
      strengths,
      weaknesses,
      missing_skills: missingSkills,
      suggested_roles: ['Software Engineer', 'Frontend Developer', 'Backend Developer'],
      improvements: [
        {
          original: 'Generic responsibility statements.',
          improved: 'Quantify outcomes and include impact-focused bullet points with metrics.',
        },
      ],
    },
  };
}

app.use(cors());
app.use(express.json());

console.log(`✅ API Provider: ${config.CURRENT_PROVIDER.toUpperCase()}`);
console.log(`🚀 Server ready at http://localhost:${config.BACKEND_PORT}`);

/**
 * Endpoint: Analyze resume
 * POST /api/analyze
 * Body: { resume: File }
 */
app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file provided' });
    }

    // Parse PDF
    let resumeData;
    try {
      resumeData = await textService.parsePDF(req.file.buffer);
    } catch (e) {
      return res.status(400).json({ error: `PDF parsing failed: ${e.message}` });
    }

    // Validate and clean text
    let resumeText;
    try {
      resumeText = textService.validateAndProcessResume(resumeData.text);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }

    // Analyze with AI
    let analysisResult;
    try {
      analysisResult = await aiService.analyzeResume(resumeText);
    } catch (e) {
      console.error('AI analysis failed:', e.message);
      analysisResult = buildFallbackResumeAnalysis(resumeText);
    }

    if (!analysisResult.success) {
      return res.status(502).json({ error: 'Failed to analyze resume' });
    }

    return res.json({
      success: true,
      data: analysisResult.data,
      metadata: {
        pages: resumeData.numPages,
        textLength: resumeText.length,
      },
    });
  } catch (err) {
    console.error('❌ Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Endpoint: Analyze resume with ATS matching
 * POST /api/analyze-with-ats
 * Body: { resume: File, jobDescription: string }
 */
app.post('/api/analyze-with-ats', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file provided' });
    }

    if (!req.body.jobDescription) {
      return res.status(400).json({ error: 'Job description is required' });
    }

    // Parse PDF
    let resumeData;
    try {
      resumeData = await textService.parsePDF(req.file.buffer);
    } catch (e) {
      return res.status(400).json({ error: `PDF parsing failed: ${e.message}` });
    }

    // Validate and clean texts
    let resumeText, jobDescription;
    try {
      resumeText = textService.validateAndProcessResume(resumeData.text);
      jobDescription = textService.validateAndProcessJD(req.body.jobDescription);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }

    // Quick ATS keyword matching
    const atsQuickMatch = atsService.calculateMatch(resumeText, jobDescription);

    // AI-powered ATS analysis
    let atsAnalysis;
    try {
      atsAnalysis = await aiService.matchATS(resumeText, jobDescription);
    } catch (e) {
      console.error('ATS analysis failed:', e.message);
      // Fallback to quick match if AI fails
      atsAnalysis = {
        success: true,
        data: {
          match_score: atsQuickMatch.match_score,
          matched_keywords: atsQuickMatch.matched_keywords,
          missing_keywords: atsQuickMatch.missing_keywords,
          analysis: 'Basic keyword matching (AI analysis unavailable)',
          recommendations: [],
        },
      };
    }

    // Resume analysis
    let resumeAnalysis;
    try {
      resumeAnalysis = await aiService.analyzeResume(resumeText);
    } catch (e) {
      console.error('Resume analysis failed:', e.message);
      resumeAnalysis = buildFallbackResumeAnalysis(resumeText);
    }

    if (!resumeAnalysis.success) {
      return res.status(502).json({ error: 'Failed to analyze resume' });
    }

    return res.json({
      success: true,
      data: {
        resume_analysis: resumeAnalysis.data,
        ats_analysis: atsAnalysis.data,
      },
      metadata: {
        pages: resumeData.numPages,
        textLength: resumeText.length,
        provider: config.CURRENT_PROVIDER,
      },
    });
  } catch (err) {
    console.error('❌ Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Health check endpoint
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    provider: config.CURRENT_PROVIDER,
    timestamp: new Date().toISOString(),
  });
});

app.listen(config.BACKEND_PORT, () => {
  console.log(`✅ Backend ready at http://localhost:${config.BACKEND_PORT}`);
});