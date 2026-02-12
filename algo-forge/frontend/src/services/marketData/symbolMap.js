/**
 * Symbol mapping for different providers
 * Maps trading symbols to provider-specific identifiers
 */

export const SYMBOL_MAPS = {
  coingecko: {
    'BTCUSDT': 'bitcoin',
    'ETHUSDT': 'ethereum',
    'SOLUSDT': 'solana',
    'BNBUSDT': 'binancecoin',
    'ADAUSDT': 'cardano',
    'DOGEUSDT': 'dogecoin',
    'MATICUSDT': 'matic-network',
    'DOTUSDT': 'polkadot',
    'AVAXUSDT': 'avalanche-2',
    'LINKUSDT': 'chainlink'
  },
  
  binance: {
    'BTCUSDT': 'BTCUSDT',
    'ETHUSDT': 'ETHUSDT',
    'SOLUSDT': 'SOLUSDT',
    'BNBUSDT': 'BNBUSDT',
    'ADAUSDT': 'ADAUSDT',
    'DOGEUSDT': 'DOGEUSDT',
    'MATICUSDT': 'MATICUSDT',
    'DOTUSDT': 'DOTUSDT',
    'AVAXUSDT': 'AVAXUSDT',
    'LINKUSDT': 'LINKUSDT'
  }
};

/**
 * Get provider-specific symbol
 * @param {string} symbol - Standard symbol (e.g., 'BTCUSDT')
 * @param {string} provider - Provider name
 * @returns {string} Provider-specific symbol
 */
export const mapSymbol = (symbol, provider) => {
  const map = SYMBOL_MAPS[provider];
  if (!map) {
    throw new Error(`Unknown provider: ${provider}`);
  }
  return map[symbol] || symbol;
};

/**
 * Get standard symbol from provider-specific symbol
 * @param {string} providerSymbol - Provider-specific symbol
 * @param {string} provider - Provider name
 * @returns {string} Standard symbol
 */
export const reverseMapSymbol = (providerSymbol, provider) => {
  const map = SYMBOL_MAPS[provider];
  if (!map) {
    throw new Error(`Unknown provider: ${provider}`);
  }
  
  const entry = Object.entries(map).find(([_, value]) => value === providerSymbol);
  return entry ? entry[0] : providerSymbol;
};

/**
 * Get all supported symbols
 * @returns {string[]}
 */
export const getSupportedSymbols = () => {
  return Object.keys(SYMBOL_MAPS.coingecko);
};
