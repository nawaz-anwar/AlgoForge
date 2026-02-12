import { useState, useEffect, useRef } from 'react';
import { marketDataService } from '../services/marketData/marketData.service';
import { auth, database } from '../services/firebase';
import { ref, onValue, set } from 'firebase/database';

const REFRESH_INTERVAL = 15000; // 15 seconds
const DEFAULT_WATCHLIST = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'];

export default function MarketOverview() {
  const [prices, setPrices] = useState([]);
  const [watchlist, setWatchlist] = useState(DEFAULT_WATCHLIST);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  // Load watchlist from Firebase
  useEffect(() => {
    if (!auth.currentUser) return;

    const watchlistRef = ref(database, `users/${auth.currentUser.uid}/watchlist`);
    
    const unsubscribe = onValue(watchlistRef, (snapshot) => {
      const data = snapshot.val();
      if (data && Array.isArray(data)) {
        setWatchlist(data);
      } else {
        // Initialize with default watchlist
        set(watchlistRef, DEFAULT_WATCHLIST);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch prices
  const fetchPrices = async () => {
    try {
      setError(null);
      const data = await marketDataService.getPrices(watchlist);
      setPrices(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch prices:', err);
      setError('Failed to load market data');
      setLoading(false);
    }
  };

  // Setup auto-refresh
  useEffect(() => {
    // Initial fetch
    fetchPrices();

    // Setup interval
    intervalRef.current = setInterval(fetchPrices, REFRESH_INTERVAL);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [watchlist]);

  // Get trend based on 24h change
  const getTrend = (change24h) => {
    if (change24h > 2) return 'bullish';
    if (change24h < -2) return 'bearish';
    return 'sideways';
  };

  // Get trend badge
  const getTrendBadge = (change24h) => {
    const trend = getTrend(change24h);
    const badges = {
      bullish: { text: 'Bullish', color: 'bg-green-100 text-green-800' },
      bearish: { text: 'Bearish', color: 'bg-red-100 text-red-800' },
      sideways: { text: 'Sideways', color: 'bg-gray-100 text-gray-800' }
    };
    return badges[trend];
  };

  // Format price
  const formatPrice = (price) => {
    if (price >= 1000) return `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
    if (price >= 1) return `$${price.toFixed(2)}`;
    return `$${price.toFixed(6)}`;
  };

  // Format change
  const formatChange = (change) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  };

  // Get change color
  const getChangeColor = (change) => {
    if (change > 0.1) return 'text-green-600';
    if (change < -0.1) return 'text-red-600';
    return 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Market Overview</h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading market data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Market Overview</h2>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
          <button
            onClick={fetchPrices}
            className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Market Overview</h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">
            Updates every 15s • {marketDataService.getProviderName()}
          </span>
          <button
            onClick={fetchPrices}
            className="text-blue-600 hover:text-blue-800 text-sm"
            title="Refresh now"
          >
            ↻
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prices.map((coin) => {
          const badge = getTrendBadge(coin.change24h);
          
          return (
            <div
              key={coin.symbol}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-lg">
                    {coin.symbol.replace('USDT', '')}
                  </h3>
                  <p className="text-xs text-gray-500">{coin.symbol}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${badge.color}`}>
                  {badge.text}
                </span>
              </div>

              <div className="mt-3">
                <p className="text-2xl font-bold">
                  {coin.error ? '—' : formatPrice(coin.price)}
                </p>
                <p className={`text-sm font-medium mt-1 ${getChangeColor(coin.change24h)}`}>
                  {coin.error ? coin.error : formatChange(coin.change24h)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {prices.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No coins in watchlist</p>
          <p className="text-sm mt-2">Add coins to start tracking prices</p>
        </div>
      )}
    </div>
  );
}
