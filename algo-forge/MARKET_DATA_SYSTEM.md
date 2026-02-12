# Market Data System Documentation

## 🎯 Overview

AlgoForge includes a **broker-independent, provider-agnostic market data system** that displays live cryptocurrency prices on the Dashboard.

### Key Features

✅ **Provider Agnostic**: Easy to switch between data providers
✅ **No Backend Dependency**: Pure frontend implementation
✅ **Free Public APIs**: No authentication required
✅ **Auto-Refresh**: Updates every 15 seconds
✅ **Customizable Watchlist**: User-specific coin tracking
✅ **Clean Architecture**: Abstraction layer for easy replacement

---

## 🏗️ Architecture

### Directory Structure

```
frontend/src/
├── components/
│   └── MarketOverview.jsx          # UI component
└── services/
    └── marketData/
        ├── provider.interface.js    # Abstract interface
        ├── coingecko.provider.js    # CoinGecko implementation
        ├── binance.provider.js      # Binance implementation
        ├── symbolMap.js             # Symbol mapping
        └── marketData.service.js    # Main service (singleton)
```

### Design Pattern

**Strategy Pattern** with **Singleton Service**

```
Dashboard → MarketDataService → Provider (CoinGecko/Binance)
```

---

## 🔌 Provider Interface

All providers must implement:

```javascript
class MarketDataProvider {
  async getPrices(symbols) {
    // Returns: [{ symbol, price, change24h }]
  }
  
  getName() {
    // Returns: "Provider Name"
  }
  
  async isAvailable() {
    // Returns: boolean
  }
}
```

---

## 🔄 Switching Providers

### Method 1: Configuration File (Recommended)

Edit `frontend/src/services/marketData/marketData.service.js`:

```javascript
// Change this line:
const ACTIVE_PROVIDER = 'coingecko'; // or 'binance'
```

### Method 2: Runtime Switching

```javascript
import { marketDataService } from './services/marketData/marketData.service';

// Switch to Binance
marketDataService.switchProvider('binance');

// Get available providers
const providers = marketDataService.getAvailableProviders();
// Returns: ['coingecko', 'binance']
```

---

## 📊 Supported Providers

### 1. CoinGecko (Default)

**API**: https://api.coingecko.com/api/v3
**Rate Limit**: ~50 calls/minute
**Authentication**: None required
**Pros**: 
- Comprehensive coin coverage
- Reliable uptime
- No API key needed

**Cons**:
- Lower rate limits
- Slightly slower response

### 2. Binance

**API**: https://api.binance.com/api/v3
**Rate Limit**: 1200 requests/minute
**Authentication**: None required (public endpoints)
**Pros**:
- High rate limits
- Fast response times
- Real-time data

**Cons**:
- Limited to Binance-listed coins
- May be blocked in some regions

---

## 🪙 Symbol Mapping

### How It Works

Different providers use different identifiers:

| Standard | CoinGecko | Binance |
|----------|-----------|---------|
| BTCUSDT  | bitcoin   | BTCUSDT |
| ETHUSDT  | ethereum  | ETHUSDT |
| SOLUSDT  | solana    | SOLUSDT |

### Adding New Symbols

Edit `frontend/src/services/marketData/symbolMap.js`:

```javascript
export const SYMBOL_MAPS = {
  coingecko: {
    'BTCUSDT': 'bitcoin',
    'NEWCOIN': 'new-coin-id',  // Add here
  },
  binance: {
    'BTCUSDT': 'BTCUSDT',
    'NEWCOIN': 'NEWCOINUSDT',  // Add here
  }
};
```

---

## 🎨 UI Components

### MarketOverview Component

**Location**: `frontend/src/components/MarketOverview.jsx`

**Features**:
- Live price display
- 24h change percentage
- Trend badges (Bullish/Bearish/Sideways)
- Auto-refresh every 15 seconds
- Loading and error states
- Manual refresh button

**Trend Logic**:
```javascript
Change > 2%   → Bullish  (Green)
Change < -2%  → Bearish  (Red)
Otherwise     → Sideways (Gray)
```

---

## 💾 Watchlist System

### Storage

Watchlists are stored in Firebase per user:

```
users/{uid}/watchlist: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT']
```

### Default Watchlist

```javascript
const DEFAULT_WATCHLIST = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'];
```

### Modifying Watchlist

Currently managed through Firebase directly. Future enhancement: Add UI for watchlist management.

---

## ⚡ Performance

### Refresh Strategy

- **Interval**: 15 seconds
- **Method**: `setInterval` with cleanup
- **Debouncing**: Watchlist changes trigger immediate fetch

### Optimization

```javascript
useEffect(() => {
  fetchPrices(); // Initial fetch
  
  const interval = setInterval(fetchPrices, 15000);
  
  return () => clearInterval(interval); // Cleanup
}, [watchlist]);
```

### No Re-render Loops

- State updates only on successful fetch
- Interval cleared on unmount
- Watchlist changes properly tracked

---

## 🔐 Security

### No Sensitive Data

✅ Uses public APIs only
✅ No API keys required
✅ No authentication needed
✅ No private data exposed

### CORS Handling

Both CoinGecko and Binance support CORS for browser requests. No proxy needed.

If CORS issues occur:
1. Check browser console
2. Verify API endpoint
3. Consider optional backend proxy (future enhancement)

---

## 🧪 Testing Checklist

### Functionality Tests

- [ ] Dashboard loads without broker connected
- [ ] Prices display correctly
- [ ] Auto-refresh works (check every 15s)
- [ ] Manual refresh button works
- [ ] Watchlist persists after page refresh
- [ ] Error handling works (disconnect internet)
- [ ] Loading state displays correctly

### Provider Tests

- [ ] CoinGecko provider works
- [ ] Binance provider works
- [ ] Switching providers works
- [ ] Symbol mapping correct
- [ ] Rate limits respected

### Edge Cases

- [ ] Empty watchlist handled
- [ ] Invalid symbols handled
- [ ] API timeout handled
- [ ] Network error handled
- [ ] Component unmount cleanup works

---

## 🚀 Adding New Providers

### Step 1: Create Provider Class

Create `frontend/src/services/marketData/newprovider.provider.js`:

```javascript
import { MarketDataProvider } from './provider.interface';
import { mapSymbol } from './symbolMap';

export class NewProvider extends MarketDataProvider {
  constructor() {
    super();
    this.baseUrl = 'https://api.newprovider.com';
    this.name = 'NewProvider';
  }

  getName() {
    return this.name;
  }

  async isAvailable() {
    try {
      const response = await fetch(`${this.baseUrl}/ping`);
      return response.ok;
    } catch {
      return false;
    }
  }

  async getPrices(symbols) {
    // Implement API call
    // Return: [{ symbol, price, change24h }]
  }
}
```

### Step 2: Add Symbol Mapping

Edit `symbolMap.js`:

```javascript
export const SYMBOL_MAPS = {
  // ... existing mappings
  newprovider: {
    'BTCUSDT': 'BTC-USD',
    'ETHUSDT': 'ETH-USD',
    // ... add mappings
  }
};
```

### Step 3: Register Provider

Edit `marketData.service.js`:

```javascript
import { NewProvider } from './newprovider.provider';

const PROVIDERS = {
  coingecko: CoinGeckoProvider,
  binance: BinanceProvider,
  newprovider: NewProvider  // Add here
};
```

### Step 4: Activate

```javascript
const ACTIVE_PROVIDER = 'newprovider';
```

---

## 🔧 Configuration Options

### Refresh Interval

Edit `MarketOverview.jsx`:

```javascript
const REFRESH_INTERVAL = 15000; // Change to desired ms
```

### Default Watchlist

Edit `MarketOverview.jsx`:

```javascript
const DEFAULT_WATCHLIST = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'];
```

### Provider Selection

Edit `marketData.service.js`:

```javascript
const ACTIVE_PROVIDER = 'coingecko'; // or 'binance'
```

---

## 📈 Future Enhancements

### Planned Features

1. **Watchlist Management UI**
   - Add/remove coins from dashboard
   - Search for new coins
   - Reorder watchlist

2. **Advanced Charting**
   - Mini sparkline charts
   - Historical price data
   - Volume indicators

3. **Price Alerts**
   - Set price targets
   - Browser notifications
   - Email alerts

4. **More Providers**
   - Kraken
   - Coinbase
   - Custom API support

5. **Backend Proxy** (Optional)
   - Rate limit management
   - Caching layer
   - Fallback providers

---

## 🐛 Troubleshooting

### Prices Not Loading

**Check**:
1. Browser console for errors
2. Network tab for API calls
3. Provider availability
4. CORS issues

**Solution**:
```javascript
// Test provider manually
import { marketDataService } from './services/marketData/marketData.service';

const available = await marketDataService.isAvailable();
console.log('Provider available:', available);
```

### Incorrect Prices

**Check**:
1. Symbol mapping correct
2. Provider API response format
3. Data transformation logic

**Solution**: Verify symbol in `symbolMap.js`

### Auto-Refresh Not Working

**Check**:
1. Interval cleanup in useEffect
2. Component mount/unmount
3. Browser console for errors

**Solution**: Check interval ref cleanup

---

## 📊 API Rate Limits

### CoinGecko

- **Free Tier**: ~50 calls/minute
- **With API Key**: 500 calls/minute
- **Recommendation**: Use for <10 coins

### Binance

- **Public API**: 1200 requests/minute
- **Weight System**: Some endpoints cost more
- **Recommendation**: Use for high-frequency updates

### Best Practices

1. Don't refresh faster than 15 seconds
2. Batch symbol requests when possible
3. Implement exponential backoff on errors
4. Cache responses when appropriate

---

## ✅ Production Checklist

Before deploying:

- [ ] Provider configured correctly
- [ ] Symbol mappings complete
- [ ] Refresh interval appropriate
- [ ] Error handling tested
- [ ] Loading states work
- [ ] Cleanup functions implemented
- [ ] No memory leaks
- [ ] CORS working
- [ ] Rate limits respected
- [ ] Fallback provider ready

---

## 🎯 Summary

The market data system is:

✅ **Independent**: No broker dependency
✅ **Flexible**: Easy provider switching
✅ **Free**: Uses public APIs
✅ **Reliable**: Error handling and fallbacks
✅ **Performant**: Optimized refresh strategy
✅ **Maintainable**: Clean architecture

**To switch providers**: Change one line in `marketData.service.js`

**To add coins**: Update `symbolMap.js`

**To add providers**: Implement interface and register

---

**Built with**: React, Firebase, CoinGecko/Binance APIs
**Architecture**: Strategy Pattern + Singleton Service
**Status**: Production Ready
