# AI Resume Analyzer - Production Edition

A production-quality AI-powered resume analyzer with structured JSON output, ATS matching, and modern UI.

## ✨ Features

### Backend
- **Structured JSON Analysis**: Returns comprehensive resume analysis including score, strengths, weaknesses, missing skills, suggested roles, and improvements
- **ATS Matching**: Compares resume against job description to calculate match score and identify missing keywords
- **API Abstraction**: Clean service layer supporting Gemini and OpenRouter
- **Robust Error Handling**: Proper validation and error messages
- **Performance Optimized**: File size limits and text cleaning

### Frontend
- **Modern UI**: Card-based layout with gradient backgrounds
- **Live Metrics**: Visual progress bars for resume score and ATS match
- **Drag & Drop**: Easy file upload with drag-and-drop support
- **Job Description Input**: Textarea for pasting job descriptions
- **Loading States**: Spinner animation during analysis
- **Analysis History**: Stores last 3 analyses in browser localStorage
- **Responsive Design**: Works on desktop and tablet
- **Print Support**: Can print analysis results

## 📦 Stack

- **Backend**: Node.js + Express
- **Frontend**: React 18.x
- **PDF Parsing**: pdfjs-dist
- **AI APIs**: Gemini / OpenRouter (abstracted)
- **HTTP**: axios, node-fetch

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ (recommend 20+)
- npm or yarn
- Gemini API key (free tier available at ai.google.dev)

### Installation

1. **Install Backend Dependencies**
```bash
cd backend
npm install
```

2. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

### Configuration

Create/update `.env` in the `backend/` directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
OPENROUTER_API_KEY=your_openrouter_key_here # optional
AI_PROVIDER=gemini # or openrouter
```

### Running the Application

#### Terminal 1 - Backend Server
```bash
cd backend
node server.js
```
Backend will run on `http://localhost:5000`

#### Terminal 2 - Frontend Dev Server
```bash
cd frontend
npm start
```
Frontend will open at `http://localhost:3000`

## 📡 API Endpoints

### 1. Analyze Resume
**POST** `/api/analyze`
- **Request**: Multipart form data with `resume` PDF file
- **Response**: 
```json
{
  "success": true,
  "data": {
    "score": 78,
    "strengths": ["..."],
    "weaknesses": ["..."],
    "missing_skills": ["..."],
    "suggested_roles": ["..."],
    "improvements": [{"original": "...", "improved": "..."}]
  },
  "metadata": {
    "pages": 1,
    "textLength": 2500
  }
}
```

### 2. Analyze with ATS Matching
**POST** `/api/analyze-with-ats`
- **Request**: Multipart form data with:
  - `resume` (PDF file)
  - `jobDescription` (string)
- **Response**:
```json
{
  "success": true,
  "data": {
    "resume_analysis": { /* same as above */ },
    "ats_analysis": {
      "match_score": 65,
      "matched_keywords": ["..."],
      "missing_keywords": ["..."],
      "analysis": "...",
      "recommendations": ["..."]
    }
  },
  "metadata": { /* ... */ }
}
```

### 3. Health Check
**GET** `/api/health`
```json
{
  "status": "ok",
  "provider": "gemini",
  "timestamp": "2026-04-29T10:30:00Z"
}
```

## 📁 Project Structure

```
ai-resume-analyzer/
├── backend/
│   ├── config.js              # Configuration & constants
│   ├── server.js              # Express app & routes
│   ├── aiService.js           # AI API abstraction
│   ├── atsService.js          # ATS keyword matching
│   ├── textService.js         # PDF parsing & text cleaning
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.js             # Main component
│   │   ├── App.css            # Styles
│   │   ├── index.js
│   │   └── reportWebVitals.js
│   ├── public/
│   │   └── index.html
│   └── package.json
│
└── .env                        # Environment variables
```

## 🔧 Service Architecture

### aiService.js
- `analyzeResume(text)`: Returns structured analysis
- `matchATS(resumeText, jobDescription)`: AI-powered ATS matching
- Supports multiple AI providers with fallback logic

### atsService.js
- `extractKeywords(text)`: Extracts meaningful keywords
- `calculateMatch(resumeText, jobDescription)`: Calculates match score

### textService.js
- `parsePDF(buffer)`: Converts PDF to text
- `cleanText(text)`: Normalizes text
- `validateAndProcessResume(text)`: Validates and processes resume
- `validateAndProcessJD(text)`: Validates job description

## 🎨 UI Components

- **ScoreCard**: Animated circular progress for resume score
- **ATSSection**: ATS match card with keywords
- **ListSection**: Reusable list display component
- **ImprovementsSection**: Shows before/after improvements
- **Drag & Drop Area**: Interactive file upload

## 📊 Analysis Output Structure

```javascript
{
  score: 0-100,
  strengths: ["bullet 1", "bullet 2", ...],
  weaknesses: ["issue 1", "issue 2", ...],
  missing_skills: ["skill 1", "skill 2", ...],
  suggested_roles: ["role 1", "role 2", ...],
  improvements: [
    { original: "weak text", improved: "better text" },
    ...
  ]
}
```

## 🔐 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | Yes | - | Google Gemini API key |
| `OPENROUTER_API_KEY` | No | - | OpenRouter API key (optional) |
| `AI_PROVIDER` | No | gemini | AI provider: 'gemini' or 'openrouter' |

## 📝 Constraints

- Max resume file size: 5MB
- Max job description size: 1MB
- Max resume text: 50,000 characters
- Max JD text: 30,000 characters
- API timeout: 60 seconds

## 🐛 Troubleshooting

### "API Provider not found"
- Ensure `GEMINI_API_KEY` is set in `.env`
- Verify the API key is valid at ai.google.dev

### "PDF parsing failed"
- Ensure the PDF is valid and not corrupted
- Try with a different PDF file

### "Module not found"
- Run `npm install` in both `backend/` and `frontend/`
- Delete `node_modules` and `package-lock.json`, then reinstall

### "Port already in use"
- Backend: Change port in `config.js`
- Frontend: Set `PORT=3001` before `npm start`

## 📈 Future Enhancements

- [ ] Resume template recommendations
- [ ] Skill proficiency levels
- [ ] Industry-specific analysis
- [ ] Interview preparation tips
- [ ] Multiple resume comparison
- [ ] Export analysis to PDF
- [ ] User authentication
- [ ] Analysis sharing

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please maintain the code structure and add comments for complex logic.

---

**Built for recruiters and job seekers** 🚀
