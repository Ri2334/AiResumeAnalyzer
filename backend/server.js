const express = require('express');
const multer = require('multer');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config();

const config = require('./config');
const aiService = require('./aiService');
const atsService = require('./atsService');
const textService = require('./textService');
const User = require('./models/User');
const Analysis = require('./models/Analysis');

const app = express();
const upload = multer({ limits: { fileSize: config.MAX_RESUME_SIZE } });

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Missing authentication token' });
    }

    const payload = jwt.verify(token, config.JWT_SECRET);
    await connectMongo();

    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

let mongoConnectPromise = null;

const connectMongo = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!mongoConnectPromise) {
    mongoConnectPromise = mongoose.connect(config.MONGODB_URI).catch((error) => {
      mongoConnectPromise = null;
      throw error;
    });
  }

  return mongoConnectPromise;
};

const createToken = (user) => jwt.sign({ userId: user._id, email: user.email }, config.JWT_SECRET, { expiresIn: '7d' });

function buildFallbackResumeAnalysis(resumeText) {
  const hasContact = /(email|phone|linkedin|github|mobile|contact)/i.test(resumeText);
  const hasExperience = /(experience|work|employment|intern|role|position)/i.test(resumeText);
  const hasEducation = /(education|bachelor|master|degree|university|college|diploma)/i.test(resumeText);
  const hasSkills = /(skills|technologies|tools|languages|proficient|expertise)/i.test(resumeText);
  const hasProjects = /(project|built|developed|created|launched|implemented)/i.test(resumeText);

  const sectionCount = [hasContact, hasExperience, hasEducation, hasSkills].filter(Boolean).length;
  const lengthScore = Math.min(30, Math.round(resumeText.length / 500));
  const structureScore = Math.min(40, sectionCount * 10);
  const projectBonus = hasProjects ? 20 : 0;
  const score = Math.min(100, Math.max(50, lengthScore + structureScore + projectBonus));

  const strengths = [
    hasExperience ? 'Clear work experience section present.' : 'Resume structure is clear.',
    hasEducation ? 'Educational background is documented.' : 'Consider adding formal education.',
    hasSkills ? 'Technical skills are highlighted.' : 'Skills section could be improved.',
    hasProjects ? 'Project work and achievements mentioned.' : 'Adding specific projects would strengthen the resume.',
  ].slice(0, 3);

  const weaknesses = [
    hasContact ? 'Contact information is accessible.' : 'Contact details should be clearly visible at the top.',
    resumeText.length < 500 ? 'Resume is quite brief; consider adding more detail.' : 'Content length is adequate.',
    /[0-9%+$£€]/i.test(resumeText) ? 'Strong use of metrics and data.' : 'Use metrics and numbers to quantify achievements.',
  ].slice(0, 2);

  const commonMissingSkills = [
    'Leadership and team management',
    'Problem-solving and analytical skills',
    'Communication and presentation abilities',
    'Project management experience',
    'Cross-functional collaboration',
  ];

  return {
    success: true,
    data: {
      score,
      strengths,
      weaknesses,
      missing_skills: commonMissingSkills.slice(0, 3),
      suggested_roles: ['Software Engineer', 'Developer', 'Technical Lead', 'Product Manager'],
      improvements: [
        {
          original: 'Job title and description',
          improved: 'Add 2-3 quantified achievements per role (e.g., "Improved performance by 40%")',
        },
        {
          original: 'Skills section',
          improved: 'Group skills by category (Languages, Frameworks, Tools, Soft Skills)',
        },
      ],
    },
  };
}

app.use(cors());
app.use(express.json());

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    await connectMongo();

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: email.toLowerCase(), password: hashedPassword });
    const token = createToken(user);

    return res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    console.error('Register failed:', error.message);
    return res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    await connectMongo();

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = createToken(user);

    return res.json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    console.error('Login failed:', error.message);
    return res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/analyses', verifyToken, async (req, res) => {
  try {
    const { fileName, analysisData } = req.body || {};

    if (!fileName || !analysisData) {
      return res.status(400).json({ error: 'fileName and analysisData are required' });
    }

    const analysis = await Analysis.create({
      userId: req.user._id,
      fileName,
      analysisData,
    });

    return res.status(201).json({
      success: true,
      data: {
        id: analysis._id,
        fileName: analysis.fileName,
        timestamp: analysis.createdAt.toLocaleString(),
        analysisData: analysis.analysisData,
      },
    });
  } catch (error) {
    console.error('Save analysis failed:', error.message);
    return res.status(500).json({ error: 'Failed to save analysis' });
  }
});

app.get('/api/analyses', verifyToken, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return res.json({
      success: true,
      data: analyses.map((analysis) => ({
        id: analysis._id,
        fileName: analysis.fileName,
        timestamp: new Date(analysis.createdAt).toLocaleString(),
        analysisData: analysis.analysisData,
      })),
    });
  } catch (error) {
    console.error('Fetch analyses failed:', error.message);
    return res.status(500).json({ error: 'Failed to fetch analyses' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Missing authentication token' });
    }

    const payload = jwt.verify(token, config.JWT_SECRET);
    await connectMongo();

    const user = await User.findById(payload.userId).lean();
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    return res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
});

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