# AlgoForge Architecture

## System Overview

AlgoForge is a multi-broker algorithmic trading SaaS platform built with a modern, scalable architecture.

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express
- **Database**: Firebase Realtime Database (NoSQL)
- **Authentication**: Firebase Admin SDK
- **Broker Integration**: Delta Exchange REST API
- **Scheduling**: node-cron
- **Encryption**: Node.js crypto module

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router
- **Charts**: Recharts
- **Auth**: Firebase Client SDK

## Architecture Layers

### 1. Authentication Layer
- Firebase JWT verification on all protected routes
- User UID extraction and attachment to requests
- Secure token-based authentication

### 2. Data Layer (Firebase Realtime Database)
```
users/{uid}/
  ├── profile/
  ├── brokers/
  ├── strategies/
  ├── deployments/
  ├── trades/
  └── analytics/
```

### 3. Broker Adapter Layer
- **BaseBroker**: Abstract class defining broker interface
- **DeltaBroker**: Delta Exchange implementation
- HMAC SHA256 signature generation
- Encrypted credential storage

### 4. Strategy Engine
- Modular strategy architecture
- EMA Crossover implementation
- Signal generation: BUY/SELL/HOLD
- Extensible for additional strategies

### 5. Backtest Engine
- Historical data fetching
- Trade simulation
- Performance metrics calculation
- Equity curve generation

### 6. Live Execution Engine
- Cron-based execution (30-second intervals)
- Active deployment monitoring
- Signal generation and order placement
- Trade tracking and PnL calculation

### 7. Risk Management
- Position limit enforcement
- Daily loss limits
- Single active position per deployment
- Pre-trade validation

## Data Flow

### Backtest Flow
```
User Request → Backtest Controller → Backtest Engine
  → Broker Adapter (fetch candles) → Strategy Engine (generate signals)
  → Trade Simulation → Analytics → Firebase → User Response
```

### Live Trading Flow
```
Cron Job → Live Engine → Fetch Active Deployments
  → Broker Adapter (fetch candles) → Strategy Engine (generate signal)
  → Risk Manager (validate) → Broker Adapter (place order)
  → Save Trade → Firebase
```

## Security

1. **API Keys**: Encrypted using AES-256-CBC
2. **Authentication**: Firebase JWT verification
3. **CORS**: Restricted to frontend URL
4. **Environment Variables**: Sensitive data in .env

## Scalability

- **Horizontal**: Multiple backend instances with shared Firebase
- **Vertical**: Node.js async/await for concurrent processing
- **Database**: Firebase auto-scaling
- **Caching**: Future Redis integration for candle data

## Monitoring

- Structured logging with timestamps
- Error tracking in middleware
- Trade history in Firebase
- Analytics dashboard

## Future Enhancements

1. WebSocket streaming for real-time data
2. Multiple broker support (Binance, Bybit)
3. Advanced strategies (RSI, MACD, ML-based)
4. Portfolio optimization
5. Subscription billing
6. Strategy marketplace
