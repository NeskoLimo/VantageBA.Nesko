# ⚡ VantageBA.Nesko

> AI-powered teleconsult platform for Business Analysts — open-source, research-driven, community-focused.

[![CI](https://github.com/YOUR_USERNAME/vantageba-nesko/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/vantageba-nesko/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## What is VantageBA.Nesko?

VantageBA.Nesko is a safe, private space for Business Analysts to vent challenges, receive AI-powered guidance, track their professional wellbeing, and contribute to anonymized BA research.

**Core capabilities (Phase 1):**
- 🤖 AI consultant specialized in BA challenges (Claude-powered)
- 📊 Real-time sentiment analysis and difficulty rating (1–10)
- 💾 Persistent sessions — never start from scratch
- 📈 Dashboard with trends and wellbeing metrics
- 🔐 Secure authentication with JWT

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL via Prisma ORM |
| AI | Anthropic Claude API |
| Deployment | Render.com |
| State | Zustand + React Query |

---

## Getting Started (Windows)

### Prerequisites

- Node.js 20+ → https://nodejs.org
- Git → https://git-scm.com
- A Render.com account → https://render.com
- An Anthropic API key → https://console.anthropic.com

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/vantageba-nesko.git
cd vantageba-nesko
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
copy .env.example .env
```

Open `.env` and fill in:
- `ANTHROPIC_API_KEY` — from console.anthropic.com
- `DATABASE_URL` — a PostgreSQL connection string
- `JWT_SECRET` — run: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

### 4. Set up the database

You need PostgreSQL running. Options:
- **Free cloud**: [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com) — copy the connection string
- **Local**: Install [PostgreSQL](https://postgresql.org/download/windows/)

```bash
npm run db:migrate
```

### 5. Start development servers

```bash
npm run dev
```

This starts:
- Frontend → http://localhost:3000
- API → http://localhost:4000
- API health check → http://localhost:4000/health

---

## Deployment to Render.com

### Option A — Blueprint (Recommended, one-click)

1. Push this repo to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click **New → Blueprint**
4. Connect your GitHub repo
5. Render reads `render.yaml` and creates all services automatically
6. Set secret env vars manually:
   - `ANTHROPIC_API_KEY`
   - `RESEND_API_KEY` (optional for Phase 1)
   - `REDIS_URL` (optional for Phase 1)

### Option B — Manual

1. Create a **PostgreSQL** database on Render (free tier)
2. Create a **Web Service** for the API:
   - Root dir: `apps/api`
   - Build: `npm install && npx prisma generate && npm run build`
   - Start: `npx prisma migrate deploy && node dist/index.js`
3. Create a **Static Site** for the frontend:
   - Build: `npm install && npm run build --workspace=apps/web`
   - Publish dir: `apps/web/dist`

---

## Project Structure

```
vantageba-nesko/
├── apps/
│   ├── web/                  # React frontend
│   │   └── src/
│   │       ├── pages/        # Route pages
│   │       ├── components/   # UI components
│   │       ├── store/        # Zustand state
│   │       ├── lib/          # API client, utilities
│   │       └── types/        # TypeScript types
│   └── api/                  # Express backend
│       ├── src/
│       │   ├── routes/       # API endpoints
│       │   ├── middleware/   # Auth, errors
│       │   └── lib/          # Prisma, JWT
│       └── prisma/           # Schema + migrations
├── .github/workflows/        # CI/CD
├── render.yaml               # Render deployment config
└── .env.example              # Environment template
```

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/sessions` | Yes | List sessions |
| POST | `/api/sessions` | Yes | Create session |
| GET | `/api/sessions/:id/messages` | Yes | Get messages |
| DELETE | `/api/sessions/:id` | Yes | Delete session |
| POST | `/api/chat/send` | Yes | Send message + get AI response |
| GET | `/api/dashboard/stats` | Yes | Get wellbeing stats |

---

## GitHub Issues Setup

When you create the GitHub repo, set up these labels:

```
phase-1       #4f46e5   Phase 1 MVP work
phase-2       #7c3aed   Phase 2 Intelligence
bug           #ef4444   Something broken
enhancement   #3b82f6   New feature
research      #22c55e   Research-related
good-first    #eab308   Good for new contributors
blocked       #f97316   Waiting on something
```

---

## Contributing

This is an open-source project. Contributions welcome!

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit with conventional commits: `feat:`, `fix:`, `docs:`
4. Open a PR against `develop`

See [CONTRIBUTING.md](CONTRIBUTING.md) for full guidelines.

---

## License

MIT © Bernard Limo — see [LICENSE](LICENSE)

---

*Built with purpose. Open by design. Powered by AI.*
