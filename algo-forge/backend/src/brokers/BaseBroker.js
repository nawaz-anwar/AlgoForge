export class BaseBroker {
  constructor(apiKey, apiSecret) {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
  }

  async getHistoricalCandles(symbol, timeframe, limit) {
    throw new Error('getHistoricalCandles must be implemented');
  }

  async placeOrder(symbol, side, quantity, orderType = 'market') {
    throw new Error('placeOrder must be implemented');
  }

  async getPositions() {
    throw new Error('getPositions must be implemented');
  }

  async cancelOrder(orderId) {
    throw new Error('cancelOrder must be implemented');
  }

  async getFills() {
    throw new Error('getFills must be implemented');
  }
}
