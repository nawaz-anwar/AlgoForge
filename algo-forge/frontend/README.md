# AlgoForge Frontend

React-based frontend for AlgoForge algorithmic trading platform.

## Features

- 🔐 Firebase Authentication
- 📊 Live Market Data (Provider-Agnostic)
- 🏦 Broker Management
- ⚡ Strategy Deployment
- 🧪 Backtesting Engine
- 📈 Analytics Dashboard

## Tech Stack

- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Auth**: Firebase Client SDK
- **Charts**: Recharts
- **Routing**: React Router
- **Market Data**: CoinGecko/Binance (switchable)

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your Firebase config

# Start development server
npm run dev
```

## Market Data System

### Switching Providers

Edit `src/services/marketData/marketData.service.js`:

```javascript
const ACTIVE_PROVIDER = 'coingecko'; // or 'binance'
```

### Adding New Coins

Edit `src/services/marketData/symbolMap.js`:

```javascript
export const SYMBOL_MAPS = {
  coingecko: {
    'NEWCOIN': 'new-coin-id'
  },
  binance: {
    'NEWCOIN': 'NEWCOINUSDT'
  }
};
```

### Adding New Providers

1. Create provider class implementing `MarketDataProvider`
2. Add symbol mappings
3. Register in `marketData.service.js`
4. Set as active provider

See `MARKET_DATA_SYSTEM.md` for detailed documentation.

## Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx
│   └── MarketOverview.jsx
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Brokers.jsx
│   ├── Strategies.jsx
│   ├── Backtest.jsx
│   └── Analytics.jsx
├── services/
│   ├── firebase.js
│   ├── api.js
│   └── marketData/
│       ├── provider.interface.js
│       ├── coingecko.provider.js
│       ├── binance.provider.js
│       ├── symbolMap.js
│       └── marketData.service.js
├── App.jsx
└── main.jsx
```

## Environment Variables

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Backend API
VITE_API_URL=http://localhost:5000/api
```

## Available Scripts

```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Manual Build

```bash
npm run build
# Deploy dist/ folder to any static host
```

## Features Documentation

### Authentication
- Email/Password login
- Firebase JWT tokens
- Automatic session management

### Market Data
- Live crypto prices
- 24h change tracking
- Auto-refresh (15s)
- Provider-agnostic architecture

### Broker Management
- Add/remove brokers
- Encrypted credential storage
- Delta Exchange support

### Strategy Deployment
- EMA Crossover strategy
- Live deployment
- Real-time monitoring

### Backtesting
- Historical simulation
- Performance metrics
- Equity curve visualization

### Analytics
- Trade history
- PnL tracking
- Win rate statistics

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Performance

- Lazy loading routes
- Optimized re-renders
- Efficient state management
- 15-second market data refresh

## Security

- Firebase authentication
- Secure API communication
- No sensitive data in localStorage
- CORS-enabled API calls

## Contributing

1. Follow React best practices
2. Use functional components + hooks
3. Implement proper cleanup in useEffect
4. Add PropTypes for components
5. Write meaningful commit messages

## Troubleshooting

### Market Data Not Loading

Check:
1. Provider availability
2. CORS settings
3. Network connectivity
4. Browser console errors

### Authentication Issues

Check:
1. Firebase configuration
2. Environment variables
3. Firebase project settings
4. Network connectivity

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## License

MIT

## Support

See main project README and documentation files:
- `QUICK_START.md` - Setup guide
- `MARKET_DATA_SYSTEM.md` - Market data documentation
- `PRODUCTION_GRADE_AUDIT.md` - Production readiness
