import cron from 'node-cron';
import { db } from '../config/firebaseAdmin.js';
import { getBrokerInstance } from './broker.service.js';
import { emaCrossoverStrategy } from '../strategies/emaCrossover.strategy.js';
import { checkRiskLimits, updateActivePosition, clearActivePosition } from './riskManager.service.js';
import { logger } from '../utils/logger.js';

let cronJob = null;
let isProcessing = false;

export const startLiveEngine = () => {
  if (cronJob) {
    logger.info('Live engine already running');
    return;
  }

  cronJob = cron.schedule('*/30 * * * * *', async () => {
    if (isProcessing) {
      logger.warn('Previous cycle still processing, skipping this cycle');
      return;
    }
    
    isProcessing = true;
    try {
      await processActiveDeployments();
    } catch (error) {
      logger.error('Live engine error:', error);
    } finally {
      isProcessing = false;
    }
  });

  logger.info('Live engine started - running every 30 seconds');
};

export const stopLiveEngine = () => {
  if (cronJob) {
    cronJob.stop();
    cronJob = null;
    logger.info('Live engine stopped');
  }
};

const processActiveDeployments = async () => {
  const deploymentsSnapshot = await db.ref('users').once('value');
  
  const promises = [];
  
  deploymentsSnapshot.forEach((userSnapshot) => {
    const uid = userSnapshot.key;
    const deployments = userSnapshot.child('deployments').val();

    if (!deployments) return;

    for (const [deploymentId, deployment] of Object.entries(deployments)) {
      if (deployment.status === 'active') {
        promises.push(processDeployment(uid, deploymentId, deployment));
      }
    }
  });
  
  await Promise.allSettled(promises);  // Process all, don't fail on one error
};

const processDeployment = async (uid, deploymentId, deployment) => {
  // CRITICAL: Use Firebase transaction for deployment-level locking
  const lockRef = db.ref(`users/${uid}/deployments/${deploymentId}/processing`);
  
  try {
    // Try to acquire lock
    const lockResult = await lockRef.transaction((current) => {
      if (current === true) {
        return; // Abort - already processing
      }
      return true; // Acquire lock
    });
    
    if (!lockResult.committed) {
      logger.warn('Deployment already processing, skipping', { deploymentId });
      return;
    }
    
    const { brokerId, symbol, timeframe } = deployment;
    
    const broker = await getBrokerInstance(uid, brokerId);
    const candles = await broker.getHistoricalCandles(symbol, timeframe, 100);
    
    // CRITICAL: Only process closed candles to prevent repainting
    const lastClosedCandleTimestamp = candles[candles.length - 2]?.timestamp;
    const lastProcessedTimestamp = deployment.lastProcessedCandleTimestamp || 0;
    
    if (lastClosedCandleTimestamp <= lastProcessedTimestamp) {
      logger.info('No new closed candle, skipping', { deploymentId });
      return;
    }

    const strategy = emaCrossoverStrategy;
    // Use second-to-last candle (last closed candle)
    const signal = strategy.generateSignal(candles, candles.length - 2, strategy.defaultConfig);

    const lastSignalSnapshot = await db.ref(`users/${uid}/deployments/${deploymentId}/lastSignal`).once('value');
    const lastSignal = lastSignalSnapshot.val();

    if (signal !== 'HOLD' && signal !== lastSignal) {
      logger.info('Signal changed', { deploymentId, signal, lastSignal });
      
      const currentPrice = candles[candles.length - 1].close;
      const quantity = 1; // Simple fixed quantity for MVP

      if (signal === 'BUY') {
        // CRITICAL: Update lastSignal BEFORE placing order to prevent crash-window duplicates
        await db.ref(`users/${uid}/deployments/${deploymentId}/lastSignal`).set(signal);
        
        const riskCheck = await checkRiskLimits(uid, deploymentId, { symbol, side: 'buy', quantity, currentPrice });
        
        if (riskCheck.allowed) {
          try {
            const order = await broker.placeOrder(symbol, 'buy', quantity);
            
            // CRITICAL: Verify order actually filled before setting position
            const orderStatus = await broker.getOrderStatus(order.orderId);
            
            if (orderStatus.status !== 'filled') {
              logger.error('Order not filled', { deploymentId, orderId: order.orderId, status: orderStatus.status });
              return;
            }
            
            const actualFillPrice = orderStatus.fillPrice || currentPrice;
            const actualQuantity = orderStatus.filledQuantity || quantity;
            
            await updateActivePosition(uid, deploymentId, {
              entryPrice: actualFillPrice,
              quantity: actualQuantity,
              side: 'buy',
              orderId: order.orderId,
              timestamp: Date.now()
            });

            await saveTrade(uid, deploymentId, {
              side: 'buy',
              entryPrice: actualFillPrice,
              quantity: actualQuantity,
              orderId: order.orderId,
              status: 'open',
              timestamp: Date.now()
            });

            logger.info('BUY order filled and confirmed', { deploymentId, price: actualFillPrice, orderId: order.orderId });
          } catch (error) {
            logger.error('Order placement failed', { deploymentId, error: error.message });
            // lastSignal already updated, won't retry
          }
        } else {
          logger.warn('Trade blocked by risk manager', riskCheck);
        }
      } else if (signal === 'SELL') {
        // CRITICAL: Update lastSignal BEFORE placing order
        await db.ref(`users/${uid}/deployments/${deploymentId}/lastSignal`).set(signal);
        
        const positionSnapshot = await db.ref(`users/${uid}/deployments/${deploymentId}/activePosition`).once('value');
        const position = positionSnapshot.val();

        if (position) {
          try {
            const order = await broker.placeOrder(symbol, 'sell', position.quantity);
            
            // CRITICAL: Verify order actually filled
            const orderStatus = await broker.getOrderStatus(order.orderId);
            
            if (orderStatus.status !== 'filled') {
              logger.error('SELL order not filled', { deploymentId, orderId: order.orderId, status: orderStatus.status });
              return;
            }
            
            const actualFillPrice = orderStatus.fillPrice || currentPrice;
            const pnl = (actualFillPrice - position.entryPrice) * position.quantity;

            await saveTrade(uid, deploymentId, {
              side: 'sell',
              entryPrice: position.entryPrice,
              exitPrice: actualFillPrice,
              quantity: position.quantity,
              orderId: order.orderId,
              pnl,
              status: 'closed',
              timestamp: Date.now()
            });

            await clearActivePosition(uid, deploymentId);

            logger.info('SELL order filled and confirmed', { deploymentId, price: actualFillPrice, pnl, orderId: order.orderId });
          } catch (error) {
            logger.error('SELL order failed', { deploymentId, error: error.message });
            // Position still exists, will retry on next signal change
          }
        } else {
          logger.warn('SELL signal but no position found', { deploymentId });
        }
      }
    }
    
    // Update last processed candle timestamp
    await db.ref(`users/${uid}/deployments/${deploymentId}/lastProcessedCandleTimestamp`).set(lastClosedCandleTimestamp);
    
  } catch (error) {
    logger.error('Deployment processing error:', { deploymentId, error: error.message });
  } finally {
    // CRITICAL: Always release lock
    await lockRef.set(false);
  }
};

const saveTrade = async (uid, deploymentId, tradeData) => {
  await db.ref(`users/${uid}/trades`).push({
    deploymentId,
    ...tradeData
  });
  
  // Update daily PnL if trade has PnL
  if (tradeData.pnl !== undefined) {
    const today = new Date().toISOString().split('T')[0];
    const dailyPnLRef = db.ref(`users/${uid}/deployments/${deploymentId}/dailyPnL/${today}`);
    const snapshot = await dailyPnLRef.once('value');
    const currentPnL = snapshot.val() || 0;
    await dailyPnLRef.set(currentPnL + tradeData.pnl);
  }
};
