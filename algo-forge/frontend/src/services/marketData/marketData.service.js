import { CoinGeckoProvider } from './coingecko.provider';
import { BinanceProvider } from './binance.provider';

/**
 * Market Data Service
 * Provides a unified interface for market data across different providers
 * 
 * CONFIGURATION: Change ACTIVE_PROVIDER to switch data source
 */

// ⚙️ CONFIGURATION - Change this to switch providers
const ACTIVE_PROVIDER = 'coingecko'; // Options: 'coingecko', 'binance'

// Provider registry
const PROVIDERS = {
  coingecko: CoinGeckoProvider,
  binance: BinanceProvider
};

/**
 * Market Data Service Class
 * Singleton pattern for consistent provider instance
 */
class MarketDataService {
  constructor() {
    this.provider = null;
    this.providerName = ACTIVE_PROVIDER;
    this.initializeProvider();
  }

  /**
   * Initialize the active provider
   */
  initializeProvider() {
    const ProviderClass = PROVIDERS[this.providerName];
    
    if (!ProviderClass) {
      console.error(`Unknown provider: ${this.providerName}, falling back to CoinGecko`);
      this.providerName = 'coingecko';
      this.provider = new CoinGeckoProvider();
    } else {
      this.provider = new ProviderClass();
    }

    console.log(`Market data provider initialized: ${this.provider.getName()}`);
  }

  /**
   * Get current prices for given symbols
   * @param {string[]} symbols - Array of trading symbols
   * @returns {Promise<Array>}
   */
  async getPrices(symbols) {
    if (!this.provider) {
      throw new Error('Market data provider not initialized');
    }

    try {
      return await this.provider.getPrices(symbols);
    } catch (error) {
      console.error('Market data service error:', error);
      throw error;
    }
  }

  /**
   * Check if provider is available
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    if (!this.provider) {
      return false;
    }
    return await this.provider.isAvailable();
  }

  /**
   * Get active provider name
   * @returns {string}
   */
  getProviderName() {
    return this.provider ? this.provider.getName() : 'Unknown';
  }

  /**
   * Switch to a different provider
   * @param {string} providerName - Name of provider to switch to
   */
  switchProvider(providerName) {
    if (!PROVIDERS[providerName]) {
      throw new Error(`Unknown provider: ${providerName}`);
    }

    this.providerName = providerName;
    this.initializeProvider();
    console.log(`Switched to provider: ${this.getProviderName()}`);
  }

  /**
   * Get list of available providers
   * @returns {string[]}
   */
  getAvailableProviders() {
    return Object.keys(PROVIDERS);
  }
}

// Export singleton instance
export const marketDataService = new MarketDataService();

// Export for testing/advanced usage
export { MarketDataService };
