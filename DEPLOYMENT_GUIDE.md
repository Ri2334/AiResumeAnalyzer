# Production Deployment Guide

## 🚀 Deploying to Production

This guide covers deploying the upgraded AI Resume Analyzer to production environments.

---

## Backend Deployment

### Option 1: Railway (Recommended)

**Step 1: Prepare Repository**
```bash
# Initialize git if not already done
git init
git add .
git commit -m "Production ready AI Resume Analyzer"
```

**Step 2: Deploy Backend**
1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Select the `backend` directory
5. Add environment variables:
   - `GEMINI_API_KEY`: Your Gemini API key
   - `OPENROUTER_API_KEY`: (optional) OpenRouter key
   - `AI_PROVIDER`: gemini
6. Deploy

**Step 3: Get Backend URL**
- Railway provides a public URL (e.g., `https://resume-analyzer-production.railway.app`)
- Update frontend API URL to use this

### Option 2: Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create resume-analyzer-backend

# Set environment variables
heroku config:set GEMINI_API_KEY=your_key_here --app resume-analyzer-backend

# Deploy
cd backend
git push heroku main
```

### Option 3: Self-Hosted (VPS/EC2)

```bash
# SSH into server
ssh user@your-server.com

# Clone repository
git clone your-repo.git
cd ai-resume-analyzer/backend

# Install dependencies
npm install --production

# Set environment variables
export GEMINI_API_KEY=your_key_here
export NODE_ENV=production

# Use PM2 to keep server running
npm install -g pm2
pm2 start server.js --name "resume-analyzer"
pm2 startup
pm2 save
```

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

**Step 1: Build Frontend**
```bash
cd frontend
npm run build
```

**Step 2: Deploy to Vercel**
1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Set Root Directory to `frontend`
5. Add environment variable:
   - `REACT_APP_API_URL`: Your backend URL
6. Deploy

**Step 3: Update Frontend Code**
In `frontend/src/App.js`, update API calls:
```javascript
const apiBaseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Usage:
fetch(`${apiBaseUrl}/api/analyze`, ...)
```

### Option 2: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
cd frontend
npm run build

# Deploy
netlify deploy --prod --dir=build
```

### Option 3: GitHub Pages

```bash
# In frontend/package.json, add:
"homepage": "https://yourusername.github.io/ai-resume-analyzer/"

# Deploy
npm run build
npm install -g gh-pages
npm run deploy
```

---

## Docker Deployment

### Create Dockerfile for Backend

```dockerfile
# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "server.js"]
```

### Create Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      GEMINI_API_KEY: ${GEMINI_API_KEY}
      AI_PROVIDER: gemini
      NODE_ENV: production

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      REACT_APP_API_URL: http://localhost:5000
```

### Run with Docker

```bash
docker-compose up --build
```

---

## Environment Variables Checklist

### Backend (.env)
```env
# Required
GEMINI_API_KEY=xxxxx

# Optional
OPENROUTER_API_KEY=xxxxx
AI_PROVIDER=gemini
NODE_ENV=production
```

### Frontend (.env)
```env
REACT_APP_API_URL=https://your-backend-url.com
```

---

## Database Setup (Optional)

For persistent history, add MongoDB:

```javascript
// Add to backend/server.js
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Create Analysis schema
const analysisSchema = new mongoose.Schema({
  fileName: String,
  analysis: Object,
  atsAnalysis: Object,
  createdAt: { type: Date, default: Date.now }
});

const Analysis = mongoose.model('Analysis', analysisSchema);
```

---

## Performance Optimization

### Backend
- Enable gzip compression
- Set up caching headers
- Use connection pooling for databases
- Monitor API response times

### Frontend
- Enable code splitting: `React.lazy()`
- Optimize images
- Use service workers for offline support
- Minify CSS/JS

### Example: Add Compression

```javascript
// backend/server.js
const compression = require('compression');
app.use(compression());
```

---

## Security Checklist

- ✅ Use HTTPS in production
- ✅ Set CORS properly
- ✅ Validate all inputs
- ✅ Rate limit API endpoints
- ✅ Don't expose API keys in frontend
- ✅ Use environment variables
- ✅ Add CSRF protection
- ✅ Sanitize file uploads

```javascript
// Example: Rate limiting
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.post('/api/analyze', limiter, upload.single('resume'), ...);
```

---

## Monitoring & Logging

### Set Up Error Tracking

```bash
# Using Sentry
npm install @sentry/node
```

```javascript
// backend/server.js
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});
```

### Monitor Performance

- Set up CloudWatch (AWS) or similar
- Log API response times
- Monitor CPU/memory usage
- Track error rates

---

## CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy Backend
        run: |
          cd backend
          npm install
          npm test  # Add tests
          
      - name: Deploy Frontend
        run: |
          cd frontend
          npm install
          npm run build
```

---

## Scaling Considerations

As traffic grows:

1. **Load Balancing**: Use Nginx or cloud provider LB
2. **Database Caching**: Implement Redis
3. **API Rate Limiting**: Prevent abuse
4. **CDN**: Distribute static assets
5. **Horizontal Scaling**: Run multiple backend instances
6. **Background Jobs**: Queue long-running tasks

---

## Cost Estimation (Monthly)

| Component | Service | Cost |
|-----------|---------|------|
| Backend Server | Railway/Heroku | $5-50 |
| Frontend Hosting | Vercel/Netlify | Free-$20 |
| Database | MongoDB Atlas | Free-100 |
| API Calls | Gemini Free Tier | Free (limited) |
| **Total** | | **$5-170** |

---

## Post-Deployment Checklist

- [ ] Test API endpoints
- [ ] Verify environment variables are set
- [ ] Check error logging is working
- [ ] Monitor initial traffic
- [ ] Set up automated backups
- [ ] Create status page
- [ ] Document deployment process
- [ ] Set up alerts for errors
- [ ] Test disaster recovery

---

## Rollback Procedure

If something goes wrong:

```bash
# Railway
railway rollback

# Heroku
heroku releases
heroku rollback v123

# Docker/Self-hosted
docker pull previous-tag
docker run previous-tag
```

---

## Support & Maintenance

- Monitor logs daily
- Update dependencies monthly
- Review error rates weekly
- Optimize slow endpoints
- Plan capacity ahead of growth

---

## Questions?

Refer to service-specific docs:
- Railway: https://docs.railway.app
- Vercel: https://vercel.com/docs
- Heroku: https://devcenter.heroku.com

---

**Last Updated:** April 29, 2026
**Status:** ✅ Ready for Production
