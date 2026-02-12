import { MarketDataProvider } from './provider.interface';
import { mapSymbol } from './symbolMap';

/**
 * CoinGecko Market Data Provider
 * Free public API, no authentication required
 * Rate limit: ~50 calls/minute
 */
export class CoinGeckoProvider extends MarketDataProvider {
  constructor() {
    super();
    this.baseUrl = 'https://api.coingecko.com/api/v3';
    this.name = 'CoinGecko';
  }

  getName() {
    return this.name;
  }

  async isAvailable() {
    try {
      const response = await fetch(`${this.baseUrl}/ping`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      return response.ok;
    } catch (error) {
      console.error('CoinGecko availability check failed:', error);
      return false;
    }
  }

  async getPrices(symbols) {
    if (!symbols || symbols.length === 0) {
      return [];
    }

    try {
      // Map symbols to CoinGecko IDs
      const coinIds = symbols.map(symbol => mapSymbol(symbol, 'coingecko'));
      const idsParam = coinIds.join(',');

      const url = `${this.baseUrl}/simple/price?ids=${idsParam}&vs_currencies=usd&include_24hr_change=true`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status}`);
      }

      const data = await response.json();

      // Transform to standard format
      return symbols.map(symbol => {
        const coinId = mapSymbol(symbol, 'coingecko');
        const coinData = data[coinId];

        if (!coinData) {
          console.warn(`No data for ${symbol} (${coinId})`);
          return {
            symbol,
            price: 0,
            change24h: 0,
            error: 'No data available'
          };
        }

        return {
          symbol,
          price: coinData.usd || 0,
          change24h: coinData.usd_24h_change || 0
        };
      });
    } catch (error) {
      console.error('CoinGecko getPrices error:', error);
      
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
