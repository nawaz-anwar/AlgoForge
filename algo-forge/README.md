# AlgoForge - Multi Broker Algo Trading SaaS

Production-grade algorithmic trading platform with multi-broker support.

## Tech Stack

### Backend
- Node.js + Express
- Firebase Admin SDK (Auth + Realtime Database)
- Delta Exchange API integration
- Node-cron for live execution

### Frontend
- React + Vite
- Tailwind CSS
- Firebase Client SDK
- Recharts

## Project Structure

```
algo-forge/
├── backend/          # Node.js execution engine
├── frontend/         # React UI
└── README.md
```

## Setup

1. Clone repository
2. Copy `.env.example` to `.env` and configure
3. Install dependencies in both backend and frontend
4. Run backend: `cd backend && npm start`
5. Run frontend: `cd frontend && npm run dev`

## Features

- Firebase Authentication
- Delta Exchange integration
- EMA Crossover strategy
- Backtesting engine
- Live deployment
- Risk management
- Analytics dashboard

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: Firebase Realtime Database
