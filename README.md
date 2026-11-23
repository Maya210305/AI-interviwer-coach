# 🧠 InterviewAI — AI-Powered Interview Coach

A full-stack SaaS application for practicing job interviews with GPT-4o powered AI coaching, real-time scoring, and personalized feedback.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| Backend | Node.js + Express |
| AI | OpenAI GPT-4o |
| Auth | Firebase Authentication |
| Database | Firebase Firestore |
| Animations | Framer Motion |
| Charts | Recharts |
| PDF Export | jsPDF + html2canvas |

## Features

- 🔐 **Firebase Authentication** (Email/Password + Google OAuth)
- 📄 **PDF Resume Upload & AI Parsing** — Extracts name, experience, skills, and more
- 🤖 **GPT-4o Personalized Questions** — 8 questions tailored to your role, type & difficulty
- ⏱️ **Live Countdown Timer** — 3 minutes per question with color-coded warnings
- 📊 **Real-time Answer Evaluation** — Overall, Communication, Technical, and Confidence scores (0-10)
- 💡 **Model Answers + Improvement Tips** per question
- 🏆 **Detailed Results Page** — Score rings, expandable Q&A breakdowns, PDF export
- 📈 **Dashboard Analytics** — Score trend charts, interview history with detail modal
- 🗑️ **Delete Past Interviews** — Manage your interview history
- 🌙 **Dark/Light Mode** — Persisted across sessions
- 📥 **Download PDF Report** — Export your full results

## Project Structure

```
ai-interview-coach/
├── client/                 # React 19 frontend (Vite + Tailwind v4)
│   ├── src/
│   │   ├── components/    # Navbar, Footer, ScoreRing, LoadingSpinner, ProtectedRoute
│   │   ├── contexts/      # ThemeContext, AuthContext, InterviewContext
│   │   ├── pages/         # Landing, Auth, Dashboard, Resume, Setup, Session, Results
│   │   ├── services/      # Firebase client, Axios API client
│   │   └── App.jsx        # Root with all providers and routes
│   └── .env               # Firebase config (copy from .env.example)
└── server/                # Express backend
    ├── controllers/       # Interview, Resume, User business logic
    ├── middleware/        # Firebase auth verification, error handler
    ├── routes/            # /api/interview, /api/resume, /api/user
    ├── services/          # OpenAI service, Firebase Admin
    └── .env               # API keys (copy from .env.example)
```

## Setup

### Prerequisites
- Node.js 18+
- A Firebase project
- An OpenAI API key

### 1. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** (Email/Password + Google sign-in)
4. Enable **Firestore Database** (start in test mode, then secure with rules)
5. Get your **web app config** for `client/.env`
6. Generate a **service account key** (Project Settings → Service accounts → Generate new private key) for `server/.env`

### 2. OpenAI Setup
1. Get an API key from [OpenAI Platform](https://platform.openai.com)
2. Add it to `server/.env`

### 3. Client Setup
```bash
cd client
copy .env.example .env   # Windows
# Or: cp .env.example .env  # Mac/Linux
# Fill in your Firebase values in .env
npm install
npm run dev
```

### 4. Server Setup
```bash
cd server
copy .env.example .env   # Windows
# Or: cp .env.example .env  # Mac/Linux
# Fill in your OpenAI key and Firebase service account JSON in .env
npm install
npm run dev
```

## Environment Variables

### `client/.env`
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=http://localhost:5000
```

### `server/.env`
```env
OPENAI_API_KEY=sk-...your_key...
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"..."}
PORT=5000
CLIENT_URL=http://localhost:5173
```

> **Note:** The `FIREBASE_SERVICE_ACCOUNT_KEY` must be the entire JSON object from your service account file, stringified into a single line.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/interview/generate` | Generate interview questions |
| POST | `/api/interview/evaluate` | Evaluate a single answer |
| POST | `/api/interview/finalize` | Save completed session to Firestore |
| POST | `/api/resume/parse` | Upload and parse a PDF resume |
| GET | `/api/user/history` | Get past interview summaries |
| GET | `/api/user/stats` | Get aggregate performance stats |
| GET | `/api/user/interview/:id` | Get full detail of a past interview |
| DELETE | `/api/user/interview/:id` | Delete a past interview |
| GET | `/api/health` | Server health check |

## Firestore Security Rules (Recommended)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /interviews/{doc} {
      allow read, write: if request.auth.uid == resource.data.uid;
      allow create: if request.auth != null;
    }
    match /resumes/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

## Deployment

- **Frontend**: Deploy `client/` to [Vercel](https://vercel.com)
  - Set env vars in Vercel dashboard
  - Update `VITE_API_BASE_URL` to your deployed server URL
- **Backend**: Deploy `server/` to [Render](https://render.com) or [Railway](https://railway.app)
  - Set all env vars in the dashboard
  - Make sure `CLIENT_URL` points to your Vercel frontend URL
