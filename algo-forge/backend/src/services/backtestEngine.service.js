import { getBrokerInstance } from './broker.service.js';
import { emaCrossoverStrategy } from '../strategies/emaCrossover.strategy.js';
import { db } from '../config/firebaseAdmin.js';
import { logger } from '../utils/logger.js';

export const runBacktest = async (uid, backtestConfig) => {
  const { brokerId, strategyId, symbol, timeframe, initialCapital = 10000 } = backtestConfig;

  logger.info('Starting backtest', { uid, symbol, timeframe });

  const broker = await getBrokerInstance(uid, brokerId);
  const candles = await broker.getHistoricalCandles(symbol, timeframe, 500);

  const strategy = emaCrossoverStrategy;
  const config = strategy.defaultConfig;

  const TAKER_FEE = 0.0005; // 0.05% taker fee (Delta Exchange typical)
  const SLIPPAGE = 0.0002; // 0.02% slippage estimate
  
  let capital = initialCapital;
  let position = null;
  let trades = [];
  let equity = [initialCapital];

  for (let i = 0; i < candles.length; i++) {
    const signal = strategy.generateSignal(candles, i, config);
    const currentPrice = candles[i].close;

    if (signal === 'BUY' && !position) {
      const quantity = Math.floor(capital / currentPrice);
      if (quantity > 0) {
        const entryPrice = currentPrice * (1 + SLIPPAGE); // Slippage on entry
        const entryCost = quantity * entryPrice;
        const entryFee = entryCost * TAKER_FEE;
        
        position = {
          entryPrice,
          quantity,
          entryTime: candles[i].timestamp
        };
        capital -= (entryCost + entryFee);
        logger.info('Backtest BUY', { price: entryPrice, quantity, fee: entryFee });
      }
    } else if (signal === 'SELL' && position) {
      const exitPrice = currentPrice * (1 - SLIPPAGE); // Slippage on exit
      const exitValue = position.quantity * exitPrice;
      const exitFee = exitValue * TAKER_FEE;
      const netExitValue = exitValue - exitFee;
      
      const pnl = netExitValue - (position.quantity * position.entryPrice);
      
      capital += netExitValue;
      
      trades.push({
        entryPrice: position.entryPrice,
        exitPrice,
        quantity: position.quantity,
        pnl,
        fees: exitFee,
        entryTime: position.entryTime,
        exitTime: candles[i].timestamp
      });

      logger.info('Backtest SELL', { price: exitPrice, pnl, fee: exitFee });
      position = null;
    }

    const currentEquity = capital + (position ? position.quantity * currentPrice : 0);
    equity.push(currentEquity);
  }

  const totalPnL = capital - initialCapital + (position ? position.quantity * candles[candles.length - 1].close : 0);
  const winningTrades = trades.filter(t => t.pnl > 0).length;
  const winRate = trades.length > 0 ? (winningTrades / trades.length) * 100 : 0;
  
  const drawdowns = [];
  let peak = equity[0];
  let maxDrawdown = 0;

  for (let i = 0; i < equity.length; i++) {
    if (equity[i] > peak) peak = equity[i];
    const drawdown = ((peak - equity[i]) / peak) * 100;
    drawdowns.push(drawdown);
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
  }

  const result = {
    symbol,
    timeframe,
    totalTrades: trades.length,
    winRate: winRate.toFixed(2),
    totalPnL: totalPnL.toFixed(2),
    maxDrawdown: maxDrawdown.toFixed(2),
    equity,
    trades,
    timestamp: Date.now()
  };

  await db.ref(`users/${uid}/analytics/backtests`).push(result);

  return result;
};
