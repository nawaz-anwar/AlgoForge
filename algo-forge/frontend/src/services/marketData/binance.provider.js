import { MarketDataProvider } from './provider.interface';
import { mapSymbol } from './symbolMap';

/**
 * Binance Market Data Provider
 * Free public API, no authentication required
 * Rate limit: 1200 requests/minute
 */
export class BinanceProvider extends MarketDataProvider {
  constructor() {
    super();
    this.baseUrl = 'https://api.binance.com/api/v3';
    this.name = 'Binance';
  }

  getName() {
    return this.name;
  }

  async isAvailable() {
    try {
      const response = await fetch(`${this.baseUrl}/ping`);
      return response.ok;
    } catch (error) {
      console.error('Binance availability check failed:', error);
      return false;
    }
  }

  async getPrices(symbols) {
    if (!symbols || symbols.length === 0) {
      return [];
    }

    try {
      // Map symbols to Binance format
      const binanceSymbols = symbols.map(symbol => mapSymbol(symbol, 'binance'));
      
      // Fetch 24hr ticker data for all symbols
      const url = `${this.baseUrl}/ticker/24hr`;
      
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Binance API error: ${response.status}`);
      }

      const data = await response.json();

      // Create a map for quick lookup
      const tickerMap = {};
      data.forEach(ticker => {
        tickerMap[ticker.symbol] = ticker;
      });

      // Transform to standard format
      return symbols.map(symbol => {
        const binanceSymbol = mapSymbol(symbol, 'binance');
        const ticker = tickerMap[binanceSymbol];

        if (!ticker) {
          console.warn(`No data for ${symbol} (${binanceSymbol})`);
          return {
            symbol,
            price: 0,
            change24h: 0,
            error: 'No data available'
          };
        }

        return {
          symbol,
          price: parseFloat(ticker.lastPrice) || 0,
          change24h: parseFloat(ticker.priceChangePercent) || 0
        };
      });
    } catch (error) {
      console.error('Binance getPrices error:', error);
      
      // Return error state for all symbols
      return symbols.map(symbol => ({
        symbol,
        price: 0,
        change24h: 0,
        error: error.message
      }));
    }
  }
}
