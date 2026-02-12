import axios from 'axios';
import { BaseBroker } from './BaseBroker.js';
import { generateSignature, createHeaders } from '../utils/deltaSigner.js';
import { logger } from '../utils/logger.js';

export class DeltaBroker extends BaseBroker {
  constructor(apiKey, apiSecret) {
    super(apiKey, apiSecret);
    this.baseUrl = 'https://api.delta.exchange';
  }

  async makeRequest(method, path, queryParams = {}, body = {}) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const queryString = new URLSearchParams(queryParams).toString();
    const bodyString = method === 'GET' ? '' : JSON.stringify(body);
    
    const signature = generateSignature(
      method,
      timestamp,
      path,
      queryString ? `?${queryString}` : '',
      bodyString,
      this.apiSecret
    );

    const headers = createHeaders(this.apiKey, signature, timestamp);
    const url = `${this.baseUrl}${path}${queryString ? `?${queryString}` : ''}`;

    try {
      const response = await axios({
        method,
        url,
        headers,
        ...(method !== 'GET' && { data: bodyString })
      });
      return response.data;
    } catch (error) {
      logger.error('Delta API error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Delta API request failed');
    }
  }

  async getHistoricalCandles(symbol, resolution = '30m', limit = 500) {
    const end = Math.floor(Date.now() / 1000);
    const start = end - (limit * this.getResolutionSeconds(resolution));

    const data = await this.makeRequest('GET', '/v2/candles', {
      symbol,
      resolution,
      start,
      end
    });

    return data.result.map(candle => ({
      timestamp: candle.time,
      open: parseFloat(candle.open),
      high: parseFloat(candle.high),
      low: parseFloat(candle.low),
      close: parseFloat(candle.close),
      volume: parseFloat(candle.volume)
    }));
  }

  async placeOrder(symbol, side, quantity, orderType = 'market_order') {
    const data = await this.makeRequest('POST', '/v2/orders', {}, {
      product_id: await this.getProductId(symbol),
      size: quantity,
      side,
      order_type: orderType
    });

    return {
      orderId: data.result.id,
      status: data.result.state,
      side: data.result.side,
      quantity: data.result.size
    };
  }

  async getOrderStatus(orderId) {
    const data = await this.makeRequest('GET', `/v2/orders/${orderId}`);
    
    return {
      orderId: data.result.id,
      status: data.result.state, // 'open', 'filled', 'cancelled', 'rejected'
      side: data.result.side,
      filledQuantity: parseFloat(data.result.size),
      fillPrice: parseFloat(data.result.average_fill_price || data.result.limit_price || 0),
      unfilled: parseFloat(data.result.unfilled_size || 0)
    };
  }

  async getPositions() {
    const data = await this.makeRequest('GET', '/v2/positions');
    
    return data.result.map(pos => ({
      symbol: pos.product_symbol,
      size: parseFloat(pos.size),
      entryPrice: parseFloat(pos.entry_price),
      unrealizedPnl: parseFloat(pos.unrealized_pnl)
    }));
  }

  async cancelOrder(orderId) {
    const data = await this.makeRequest('DELETE', `/v2/orders/${orderId}`);
    return data.result;
  }

  async getFills() {
    const data = await this.makeRequest('GET', '/v2/fills');
    
    return data.result.map(fill => ({
      orderId: fill.order_id,
      symbol: fill.product_symbol,
      side: fill.side,
      price: parseFloat(fill.price),
      quantity: parseFloat(fill.size),
      timestamp: fill.created_at
    }));
  }

  async getProductId(symbol) {
    const data = await this.makeRequest('GET', '/v2/products', { symbol });
    return data.result[0]?.id;
  }

  getResolutionSeconds(resolution) {
    const map = {
      '1m': 60,
      '5m': 300,
      '15m': 900,
      '30m': 1800,
      '1h': 3600,
      '4h': 14400,
      '1d': 86400
    };
    return map[resolution] || 1800;
  }
}
