# 🚀 AI Resume Analyzer

An intelligent web application that analyzes resumes using AI, provides structured feedback, and evaluates compatibility with job descriptions (ATS Matching).

---

## 🔥 Features

### 📄 Resume Analysis

* Upload PDF resumes
* AI extracts and analyzes content
* Provides:

  * 💪 Strengths
  * ⚠️ Weaknesses
  * 🎯 Missing Skills
  * 💼 Suggested Job Roles

---

### 📊 Resume Scoring

* Generates an overall resume score (out of 100)
* Visual circular progress indicator

---

### 🤖 ATS Matching

* Paste a job description
* Compare resume against job role
* Get:

  * ATS match score
  * Missing keywords
  * Improvement suggestions

---

### 🧠 AI-Powered Insights

* Uses Gemini API for intelligent analysis
* Context-aware feedback (not generic)

---

### 🎨 Modern UI

* Clean gradient-based UI
* Drag & Drop resume upload
* Responsive design
* Section-wise structured results

---

## 🛠️ Tech Stack

### Frontend

* React.js
* CSS (Custom styling)
* Axios

### Backend

* Node.js
* Express.js
* Multer (file upload)
* pdf-parse (PDF extraction)

### AI Integration

* Google Gemini API

---

## 📁 Project Structure

ai-resume-analyzer/

├── backend/
│   ├── server.js
│   ├── textService.js
│   ├── aiService.js
│   ├── atsService.js
│   ├── .env
│   └── package.json

├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── api.js
│   │   └── components/
│   ├── public/
│   └── package.json

└── README.md

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repository

git clone [https://github.com/YOUR_USERNAME/ai-resume-analyzer.git](https://github.com/YOUR_USERNAME/ai-resume-analyzer.git)
cd ai-resume-analyzer

---

### 2️⃣ Backend Setup

cd backend
npm install

Create `.env` file:

GEMINI_API_KEY=AIzaSyBe81C-qxTqS1TSUEUyxdKSH2fSgqH6yAs

Run backend:

node server.js

Backend runs on:
[http://localhost:5000](http://localhost:5000)

---

### 3️⃣ Frontend Setup

cd frontend
npm install
npm start

Frontend runs on:
[http://localhost:3000](http://localhost:3000)

---

## 📌 API Endpoints

### Analyze Resume

POST /analyze

* Input: PDF file
* Output: AI analysis

---

### ATS Matching

POST /ats-match

* Input: Resume + Job Description
* Output: Match score + suggestions

---

## 🔮 Future Enhancements

* 📊 Advanced analytics dashboard
* 🌐 Deployment (Vercel + Render)
* 🧠 Multi-model AI support

---

## 🎯 Use Cases

* Students improving resumes
* Job seekers preparing for ATS filters
* Career guidance tools
* Placement preparation

---

## 💡 What Makes This Project Stand Out

* Real-world problem solving (resume screening)
* AI integration (not static logic)
* Full-stack implementation
* ATS-based evaluation (industry relevant)
* Clean UI + structured output

---

## 👨‍💻 Author

Rishi Joshi

* Email: rishi.joshi.ddu@gmail.com
* LinkedIn: https://www.linkedin.com/in/rishijoshi11/
* GitHub: https://github.com/Ri2334

---

## ⭐ Support

If you found this project useful:

* Star the repository
* Fork it
* Contribute

---

