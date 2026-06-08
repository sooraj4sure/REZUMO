# AI-Based Resume Screening & Adaptive MCQ Interview Assessment System

> MCA Final Semester Project — Full-Stack AI System

## Tech Stack
- **Frontend/Backend**: Next.js 15, TypeScript, Tailwind CSS, NextAuth.js
- **Database**: MongoDB Atlas + Mongoose
- **AI/NLP**: Python FastAPI, spaCy, scikit-learn TF-IDF
- **File Storage**: Cloudinary
- **PDF Reports**: @react-pdf/renderer

## Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- MongoDB Atlas account
- Cloudinary account

### 1. Clone and setup
```bash
git clone <your-repo>
cd ats-project
```

### 2. Next.js setup
```bash
cd nextjs-app
npm install
cp .env.local.example .env.local
# Fill in your credentials in .env.local
npm run dev
```

### 3. Python setup
```bash
cd python
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_md
cp .env.example .env
# Fill in MONGODB_URI in .env
uvicorn main:app --reload --port 8000
```

### 4. Import datasets (run once)
```bash
cd python
python import_questions.py   # 5,699 MCQ questions
python import_postings.py    # 123,849 job postings (~5 min)
```

## Project URLs
| Service | URL |
|---------|-----|
| Next.js App | http://localhost:3000 |
| FastAPI Service | http://localhost:8000 |
| FastAPI Docs | http://localhost:8000/docs |

## Features
- Resume upload (PDF/DOCX) with spaCy NLP parsing
- 11-parameter ATS scoring (0-100)
- TF-IDF job matching against 123K postings
- Adaptive MCQ from 5,699 questions
- Skill-wise evaluation + learning paths
- Recharts analytics dashboard
- PDF report generation
- Admin panel with audit logging
