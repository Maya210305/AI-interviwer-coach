# 🧠 InterviewAI — AI-Powered Interview Coach

A full-stack SaaS application for practicing job interviews with GPT-4o powered AI coaching, real-time scoring, and personalized feedback.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS v3 |
| Backend | Node.js + Express |
| AI | OpenAI GPT-4o |
| Auth | Firebase Authentication |
| Database | Firebase Firestore |
| Animations | Framer Motion |
| Charts | Recharts |
| PDF Export | jsPDF + html2canvas |

## Project Structure

```
ai-interview-coach/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Navbar, Footer, ScoreRing, LoadingSpinner, ProtectedRoute
│   │   ├── contexts/      # ThemeContext, AuthContext, InterviewContext
│   │   ├── pages/         # Landing, Auth, Dashboard, Resume, Setup, Session, Results
│   │   ├── services/      # Firebase client, Axios API client
│   │   └── App.jsx        # Root with all providers and routes
│   └── .env               # Firebase config (fill in values)
└── server/                # Express backend
    ├── controllers/       # Interview, Resume, User business logic
    ├── middleware/        # Firebase auth verification, error handler
    ├── routes/            # /api/interview, /api/resume, /api/user
    ├── services/          # OpenAI service, Firebase Admin
    └── .env               # API keys (fill in values)
```

## Setup

### 1. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** (Email/Password + Google)
4. Enable **Firestore Database**
5. Get your web app config for `client/.env`
6. Generate a service account key for `server/.env`

### 2. OpenAI Setup
1. Get an API key from [OpenAI Platform](https://platform.openai.com)
2. Add it to `server/.env`

### 3. Client Setup
```bash
cd client
cp .env.example .env
# Fill in your Firebase values in .env
npm install
npm run dev
```

### 4. Server Setup
```bash
cd server
cp .env.example .env
# Fill in your OpenAI key and Firebase service account in .env
npm install
npm run dev
```

## Environment Variables

### `client/.env`
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_API_BASE_URL=http://localhost:5000
```

### `server/.env`
```
OPENAI_API_KEY=
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
PORT=5000
CLIENT_URL=http://localhost:5173
```

## Features

- 🔐 Firebase Authentication (Email + Google OAuth)
- 📄 PDF Resume upload and AI parsing
- 🤖 GPT-4o generates 8 personalized interview questions
- ⏱️ Live countdown timer per question (3 min)
- 📊 Real-time answer evaluation with scores (0-10)
- 🏆 Detailed results: Overall, Communication, Technical, Confidence scores
- 💡 Model answers + improvement tips per question
- 📈 Score trend charts on dashboard
- 🌙 Dark/light mode
- 📥 Download results as PDF

## Deployment

- **Frontend**: Deploy `client/` to [Vercel](https://vercel.com) — set env vars in dashboard
- **Backend**: Deploy `server/` to [Render](https://render.com) or [Railway](https://railway.app)
- Update `VITE_API_BASE_URL` in Vercel env vars to point to your deployed backend URL
