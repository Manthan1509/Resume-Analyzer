# ResumeIQ — AI Resume Analyzer & ATS Matcher

A MERN stack application that helps job seekers optimize their resumes using AI. Upload your resume PDF, paste a job description, and get an ATS score, skill gap analysis, and AI-powered improvement suggestions powered by Google Gemini.

## Features

- **PDF Resume Upload** — Upload and extract text from resume PDFs
- **ATS Score** — Get a 0–100 compatibility score against any job description
- **Skill Gap Analysis** — See matched and missing skills at a glance
- **AI Suggestions** — Gemini-powered improvement recommendations
- **Keyword Optimization** — Keywords to add for better ATS ranking
- **Analysis History** — Dashboard to track all past analyses
- **Recruiter Dashboard** — View and rank all candidate submissions by score
- **JWT Authentication** — Secure login for candidates and recruiters

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| AI | Google Gemini 1.5 Flash |
| Auth | JWT + bcryptjs |
| File Handling | Multer + pdf-parse |

## Project Structure

```
ai-resume-analyzer/
├── server/
│   ├── index.js              # Express app entry point
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   ├── models/
│   │   ├── User.js           # User schema
│   │   └── Analysis.js       # Analysis results schema
│   ├── routes/
│   │   ├── auth.js           # Register & Login
│   │   └── resume.js         # Upload, analyze, history
│   └── utils/
│       └── gemini.js         # Gemini API integration
│
└── client/
    └── src/
        ├── context/
        │   └── AuthContext.jsx    # Global auth state
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx     # Analysis history
        │   ├── Analyze.jsx       # Upload form
        │   ├── Results.jsx       # AI analysis results
        │   └── RecruiterDashboard.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── ScoreGauge.jsx    # Animated score circle
        └── utils/
            └── api.js            # Axios instance + interceptors
```

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- Google Gemini API key (free at [Google AI Studio](https://aistudio.google.com))

### 1. Clone and Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resume-analyzer
JWT_SECRET=your_long_random_secret_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run the Application

```bash
# Terminal 1 — Start backend
cd server
npm run dev

# Terminal 2 — Start frontend
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |

### Resume
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/resume/analyze` | ✓ | Upload PDF + analyze |
| GET | `/api/resume/history` | ✓ | Get user's analyses |
| GET | `/api/resume/:id` | ✓ | Get single analysis |
| DELETE | `/api/resume/:id` | ✓ | Delete analysis |
| GET | `/api/resume/recruiter/all` | Recruiter | All candidate analyses |

## Deployment

### Backend (Render / Railway)

1. Push to GitHub
2. Connect repo on Render → New Web Service
3. Set build command: `cd server && npm install`
4. Set start command: `node server/index.js`
5. Add environment variables from `.env`

### Frontend (Vercel)

1. Connect GitHub repo on Vercel
2. Set root directory to `client`
3. Build command: `npm run build`
4. Add environment variable: `VITE_API_URL=https://your-backend-url.onrender.com`

> **Note:** Update `api.js` to use `import.meta.env.VITE_API_URL` as `baseURL` for production.

## How It Works

1. User uploads a PDF resume → `multer` stores it in memory
2. `pdf-parse` extracts the raw text from the PDF
3. Text + job description are sent to **Gemini 1.5 Flash** with a structured prompt
4. Gemini returns a JSON with ATS score, skill gaps, and suggestions
5. Results are saved to MongoDB and displayed in the UI

## License

MIT
