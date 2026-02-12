import { calculateEMA } from '../utils/indicators.js';

export const emaCrossoverStrategy = {
  name: 'EMA Crossover',
  description: 'Buy when fast EMA crosses above slow EMA, sell when crosses below',
  
  defaultConfig: {
    fastPeriod: 9,
    slowPeriod: 21
  },

  generateSignal: (candles, index, config) => {
    const { fastPeriod, slowPeriod } = config;
    
    if (index < slowPeriod) {
      return 'HOLD';
    }

    const closePrices = candles.slice(0, index + 1).map(c => c.close);
    
    const fastEMA = calculateEMA(closePrices, fastPeriod);
    const slowEMA = calculateEMA(closePrices, slowPeriod);
    
    if (!fastEMA || !slowEMA) return 'HOLD';

    const currentFast = fastEMA[fastEMA.length - 1];
    const currentSlow = slowEMA[slowEMA.length - 1];
    const prevFast = fastEMA[fastEMA.length - 2];
    const prevSlow = slowEMA[slowEMA.length - 2];

    // Bullish crossover
    if (prevFast <= prevSlow && currentFast > currentSlow) {
      return 'BUY';
    }
    
    // Bearish crossover
    if (prevFast >= prevSlow && currentFast < currentSlow) {
      return 'SELL';
    }

    return 'HOLD';
  }
};
