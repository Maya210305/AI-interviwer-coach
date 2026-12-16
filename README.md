# InterviewAI — AI-Powered Interview Coach

A full-stack mock interview platform powered by **Google Gemini** (`gemini-3.5-flash-lite`), **React 19**, **Express**, and **SQLite** (`node:sqlite`). Practice role-specific interviews, upload your PDF resume for personalized questions, receive real-time scoring and model answers, chat with a 24/7 AI interview coach, and track your progress on an analytics dashboard.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons |
| **PDF & Export** | `react-dropzone`, `jspdf`, `html2canvas` |
| **Backend** | Node.js (ESM), Express 4, `multer`, `pdf-parse` |
| **AI Engine** | Google Gemini via `@google/genai` (`gemini-3.5-flash-lite` with automatic retry/fallback) |
| **Auth** | Email/Password (`scrypt` + HMAC-SHA256 JWT) & Google OAuth 2.0 (Google Identity Services) |
| **Database** | Persistent SQLite (`node:sqlite` stored at `server/data/interview_ai.db`) |

---

## Features

- **Authentication & Google Sign-In**
  - Email/password registration and login with `scrypt` salted password hashing and 7-day JWT sessions.
  - **Continue with Google** via Google Identity Services popup + server-side OAuth redirect fallback.
  - Password reset flow (`/forgot-password` → `/reset-password`).
- **PDF Resume Upload & Parsing** (`/resume`)
  - Drag-and-drop PDF upload parsed on the server with `pdf-parse`.
  - Extracts key sections (Name, Summary, Experience, Education, Skills, Projects) and persists them per user to personalize interview questions.
- **Interview Setup** (`/setup`)
  - Filterable Job Role selector by category (`Engineering`, `Data & AI`, `Product & Design`, `Leadership`), popular quick-pick chips, and custom role support.
  - Configurable interview type (`Technical`, `Behavioral`, `HR`), difficulty (`Easy`, `Medium`, `Hard`), and question count (`5`, `8`, or `10`).
- **Live Interview Session** (`/interview`)
  - Per-question 3-minute countdown timer with color-coded warnings, progress bar, skip confirmation, and `Ctrl+Enter` shortcut.
  - Real-time AI evaluation for every submitted answer.
- **Detailed Results & PDF Export** (`/results`)
  - Score rings for Overall, Communication, Technical, and Confidence (`0–10`).
  - Expandable question-by-question breakdown with score explanations, strengths, areas to improve, model `10/10` answers, and personalized overall tips.
  - One-click **Download PDF Report** and direct shortcut to discuss results with the AI Coach.
- **24/7 AI Coach Chat** (`/chat`)
  - Multi-turn Gemini AI interview coach with persistent conversation history, starter prompts, and conversation management.
- **Analytics Dashboard** (`/dashboard`)
  - Total sessions, average/best score cards, 7-session score trend line chart, category breakdown bars, and full interview history modal with delete support.
- **Light & Dark Mode**
  - Persisted theme toggle across the entire app.

---

## Project Structure

```text
ai-interview/
├── client/                         # React 19 + Vite + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── components/             # Navbar, Footer, ScoreRing, LoadingSpinner, ProtectedRoute
│   │   ├── contexts/               # AuthContext, InterviewContext, ThemeContext
│   │   ├── pages/                  # LandingPage, AuthPage, ForgotPasswordPage, ResetPasswordPage,
│   │   │                           # Dashboard, ResumeUpload, InterviewSetup, InterviewSession,
│   │   │                           # ResultsPage, ChatPage
│   │   ├── services/               # Axios API client (api.js)
│   │   ├── App.jsx                 # Router & providers
│   │   └── index.css               # Tailwind v4 @theme & component utilities
│   ├── index.html                  # Includes Google Identity Services script
│   └── .env                        # Client environment variables
└── server/                         # Node.js + Express backend
    ├── controllers/                # authController, interviewController, resumeController,
    │                               # userController, chatController
    ├── middleware/                 # JWT verification (auth.js), global errorHandler
    ├── routes/                     # /api/auth, /api/interview, /api/resume, /api/user, /api/chat
    ├── services/                   # db.js (SQLite), authService.js, gemini.js
    ├── tests/                      # Integration tests (chat.test.js)
    ├── data/                       # SQLite database file (auto-created at runtime)
    └── .env                        # Server environment variables
```

---

## Prerequisites

- **Node.js `22.5+`** (tested on Node.js `v24.16.0` for built-in `node:sqlite`)
- **Google Gemini API Key** — [Google AI Studio](https://aistudio.google.com/)
- **Google OAuth 2.0 Client ID & Secret** *(required for "Continue with Google")* — [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

---

## Environment Configuration

### 1. Server (`server/.env`)

```env
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key

# Google OAuth 2.0 Credentials
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 2. Client (`client/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

### 3. Google Cloud Console Setup (for "Continue with Google")

In **APIs & Services → Credentials → OAuth 2.0 Client IDs**, configure your Web client with:
- **Authorized JavaScript origins:** `http://localhost:5173`
- **Authorized redirect URIs:** `http://localhost:5000/api/auth/google/callback`

---

## Installation & Running Locally

### 1. Start the Backend Server

```bash
cd server
npm install
npm run dev
```

The API runs on `http://localhost:5000` and automatically initializes `server/data/interview_ai.db` on startup.

### 2. Start the Frontend Client

```bash
cd client
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

> **Windows PowerShell note:** If `npm` is blocked by execution policy (`npm.ps1`), run `npm.cmd run dev` or `node index.js` (for the server).

---

## API Reference

All routes except `/`, `/api/health`, and `/api/auth/*` (excluding `/api/auth/me`) require `Authorization: Bearer <token>`.

### System & Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API status and endpoint directory |
| `GET` | `/api/health` | Health check (`database`, `geminiConfigured`, `googleOAuthConfigured`) |
| `POST` | `/api/auth/register` | Create an account and return `{ user, token }` |
| `POST` | `/api/auth/login` | Sign in with email/password and return `{ user, token }` |
| `POST` | `/api/auth/google` | Verify Google ID token, access token, or auth code |
| `GET` | `/api/auth/google/redirect` | Server-side Google OAuth redirect fallback |
| `GET` | `/api/auth/google/callback` | Google OAuth callback handler |
| `GET` | `/api/auth/me` | Get the currently authenticated user |
| `POST` | `/api/auth/forgot-password` | Generate a password reset token |
| `POST` | `/api/auth/reset-password` | Reset password with token and issue a new JWT |

### Interviews, Resumes, Analytics & Chat

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/interview/generate` | Generate tailored interview questions via Gemini |
| `POST` | `/api/interview/evaluate` | Evaluate an answer with scores, feedback, and model answer |
| `POST` | `/api/interview/finalize` | Compute aggregate scores, generate tips, and save to SQLite |
| `POST` | `/api/resume/parse` | Upload and parse a PDF resume (`multipart/form-data`, field `resume`) |
| `GET` | `/api/resume` | Fetch the user's saved parsed resume |
| `DELETE` | `/api/resume` | Delete the user's saved resume |
| `GET` | `/api/user/history` | List past interview sessions (up to 30, newest first) |
| `GET` | `/api/user/stats` | Get aggregate stats (`totalInterviews`, `averageScore`, `bestScore`, `recentTrend`, `byType`, `byDifficulty`) |
| `GET` | `/api/user/interview/:id` | Get full details of a saved interview |
| `DELETE` | `/api/user/interview/:id` | Delete a saved interview |
| `POST` | `/api/chat` | Send a message to the AI Interview Coach (`{ message, conversation_id? }`) |
| `GET` | `/api/chat/conversations` | List user's chat conversations |
| `GET` | `/api/chat/conversations/:id` | Get a conversation and its messages |
| `DELETE` | `/api/chat/conversations/:id` | Delete a conversation |

---

## Testing & Production Build

### Run Backend Integration Tests

With the backend running on port `5000`:

```bash
node server/tests/chat.test.js
```

### Build Frontend for Production

```bash
cd client
npm run build
```

The production bundle is output to `client/dist/`.
