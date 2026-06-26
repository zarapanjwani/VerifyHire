# VerifyHire🛡️

> AI-powered job scam detection for students and job seekers.

## Features

- **Job Scam Detection** — Paste any job description, get a trust score + red flags in 10 seconds
- **Recruiter Verification** — Check email domain, AI analysis, community report cross-check
- **Offer Letter Analysis** — Upload PDF/image or paste text, detect missing details & suspicious clauses
- **Community Reports** — Social feed of scam reports, upvote system, filter by type

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React + Vite + TailwindCSS + Framer Motion |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| AI | Google Gemini 1.5 Flash |
| File Upload | Multer |

---

## Setup

### 1. Clone & Install

```bash
git clone <repo>
cd VerifyHire

# Install all dependencies
npm run install:all
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/VerifyHire
JWT_SECRET=your_secret_key_here_make_it_long
JWT_EXPIRE=7d
GEMINI_API_KEY=your_gemini_api_key_here
CLIENT_URL=http://localhost:5173
```

### 3. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key (free)
3. Paste it in `server/.env` as `GEMINI_API_KEY`

### 4. Start MongoDB

```bash
# macOS
brew services start mongodb-community

# Ubuntu
sudo systemctl start mongod

# Or use MongoDB Atlas (cloud) — update MONGO_URI in .env
```

### 5. Run the App

```bash
# From root — runs both server and client
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api

---

## Project Structure

```
trustgraph-ai/
├── client/                    # React frontend
│   └── src/
│       ├── components/
│       │   ├── layout/        # AppLayout (sidebar + navbar)
│       │   └── shared/        # TrustScoreRing, RiskBadge, SkeletonLoader, AnalysisResult
│       ├── context/           # AuthContext
│       ├── pages/             # Landing, Login, Register, Dashboard, JobAnalysis, RecruiterVerify, OfferLetter, Community
│       └── services/          # api.js (axios instance)
│
└── server/                    # Express backend
    ├── controllers/           # authController, analysisController, recruiterController, offerLetterController, reportController, dashboardController
    ├── models/                # User, Analysis, Recruiter, Report, OfferLetter
    ├── routes/                # auth, analysis, recruiter, offerLetter, report, dashboard
    ├── services/              # geminiService.js (all AI prompts)
    ├── middleware/            # auth.js (JWT), errorHandler.js
    └── server.js
```

---

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Analysis
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/analysis/job` | Analyze job description |
| GET | `/api/analysis/my` | User's past analyses |

### Recruiter
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/recruiter/check` | Verify a recruiter |
| GET | `/api/recruiter/flagged` | List flagged recruiters |

### Offer Letter
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/offer-letter/analyze` | Analyze offer letter |
| GET | `/api/offer-letter/my` | User's past analyses |

### Reports
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/reports` | Submit a report |
| GET | `/api/reports` | Get community reports |
| POST | `/api/reports/:id/upvote` | Upvote a report |
| GET | `/api/reports/stats` | Report statistics |

### Dashboard
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/dashboard` | User dashboard stats |

---

## Security Features

- JWT authentication with 7-day expiry
- bcrypt password hashing (12 rounds)
- Rate limiting (100 req/15min globally, 10 req/min for AI routes)
- Helmet.js security headers
- MongoDB injection prevention (express-mongo-sanitize)
- CORS configured for client URL only

---

## Deployment Notes

- Set `NODE_ENV=production` in server `.env`
- Use MongoDB Atlas for cloud database
- Deploy server to Railway / Render / Heroku
- Deploy client to Vercel / Netlify (set `VITE_API_URL` if needed)
- Store `GEMINI_API_KEY` as environment variable in hosting platform

---

## Design System

| Token | Value |
|-------|-------|
| Primary | `#0A66C2` |
| Success | `#16A34A` |
| Warning | `#F59E0B` |
| Danger | `#DC2626` |
| Font | Inter |
| Border radius | `rounded-xl` (12px) |

---

Built for hackathons. Demo-ready. Investor-ready.
