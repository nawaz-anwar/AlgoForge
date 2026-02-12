/**
 * Market Data Provider Interface
 * All providers must implement this interface to ensure consistency
 */

export class MarketDataProvider {
  /**
   * Get current prices for given symbols
   * @param {string[]} symbols - Array of trading symbols (e.g., ['BTCUSDT', 'ETHUSDT'])
   * @returns {Promise<Array<{symbol: string, price: number, change24h: number}>>}
   */
  async getPrices(symbols) {
    throw new Error('getPrices() must be implemented by provider');
  }

  /**
   * Get provider name
   * @returns {string}
   */
  getName() {
    throw new Error('getName() must be implemented by provider');
  }

  /**
   * Check if provider is available
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    throw new Error('isAvailable() must be implemented by provider');
  }
}
