# OneVest — Unified Multi-Asset Investing Prototype

> SEBI Securities Market TechSprint Hackathon Submission

OneVest is a unified multi-asset portfolio dashboard that aggregates holdings across multiple brokers, mutual fund platforms, and bond platforms into a single view. It provides real-time risk and diversification alerts powered by rule-based analysis, an AI-powered investor education chatbot (using Anthropic Claude), and a discovery page for exploring new asset classes. The portfolio data is simulated to demonstrate what a production system would look like when connected to SEBI's Account Aggregator (AA) framework — no real broker, bank, or payment APIs are used.

## What's Real vs. Mocked

| Feature | Status |
|---------|--------|
| Connecting to real broker/bank accounts | **Mocked** (seed data) |
| Consolidated dashboard & analytics | **Fully real** |
| Risk/diversification alerts | **Fully real logic** |
| AI chatbot for investor education | **Fully real** (Claude API) |
| Actually placing an investment order | **Mockup screen only** |

## Quick Start

### Prerequisites
- Node.js 18+ installed
- An Anthropic API key (for the AI chatbot feature)

### Setup

```bash
# 1. Clone and enter the project
cd one-vest

# 2. Create your .env file for the backend
cp server/.env.example server/.env
# Edit server/.env and add your ANTHROPIC_API_KEY

# 3. Install all dependencies (root + client + server)
npm install

# 4. Start both frontend and backend
npm run dev
```

The app will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes (for chatbot) | Your Anthropic API key for Claude |
| `PORT` | No (default: 3001) | Backend server port |

> **Note:** All features except the AI chatbot work without an API key. The chatbot will show a friendly error message if the key is missing.

## Architecture

```
one-vest/
├── client/                    # React (Vite) + Tailwind CSS frontend
│   └── src/
│       ├── components/        # Reusable UI components
│       │   ├── Dashboard/     # Portfolio summary, charts, table
│       │   ├── Alerts/        # Risk alert cards
│       │   ├── Chatbot/       # AI chat widget
│       │   ├── Discover/      # Asset cards + demo modal
│       │   └── Layout/        # Navbar + Footer
│       ├── pages/             # DashboardPage, DiscoverPage
│       └── hooks/             # Data fetching hooks
├── server/                    # Node.js + Express backend
│   └── src/
│       ├── db/                # SQLite setup + seed data
│       ├── routes/            # API route handlers
│       └── services/          # Business logic
└── package.json               # Root workspace scripts
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/portfolio` | Aggregated portfolio with breakdowns |
| GET | `/api/alerts` | Risk & diversification alerts |
| POST | `/api/chat` | AI chatbot (body: `{ message: string }`) |
| GET | `/api/health` | Server health check |

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 4, Recharts, Lucide Icons
- **Backend:** Node.js, Express 4, better-sqlite3
- **AI:** Anthropic Claude (claude-sonnet-4-6)
- **Database:** SQLite (file-based, zero external setup)

## Disclaimer

This is a demo prototype. Portfolio data is simulated. The real version would use SEBI/NSDL-CDSL Account Aggregator framework for live account linkage. No real financial transactions are performed.
