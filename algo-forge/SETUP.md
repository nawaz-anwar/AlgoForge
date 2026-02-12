# AlgoForge Setup Guide

## Prerequisites

- Node.js 18+ installed
- Firebase project created
- Delta Exchange account with API credentials

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Enable Realtime Database
5. Download service account key (Project Settings > Service Accounts)
6. Copy web app config (Project Settings > General)

## Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
PORT=5000
ENCRYPTION_KEY=your-32-character-secret-key-here
FRONTEND_URL=http://localhost:5173
```

Start backend:
```bash
npm start
```

## Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file:
```
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
VITE_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm run dev
```

## Usage

1. Open http://localhost:5173
2. Sign up with email/password
3. Add Delta Exchange broker credentials
4. Run backtest on EMA Crossover strategy
5. Deploy strategy live
6. Monitor trades in Analytics

## Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel
```

### Backend (Render)
1. Connect GitHub repo
2. Set environment variables
3. Deploy

## Firebase Database Structure

```
users/
  {uid}/
    brokers/
      {brokerId}/
        brokerName
        apiKeyEncrypted
        apiSecretEncrypted
    strategies/
      {strategyId}/
        name, type, config
    deployments/
      {deploymentId}/
        strategyId, brokerId, symbol, status
    trades/
      {tradeId}/
        side, entryPrice, exitPrice, pnl
    analytics/
      totalPnL, winRate, drawdown
```
