import { db } from '../config/firebaseAdmin.js';
import { logger } from '../utils/logger.js';

export const checkRiskLimits = async (uid, deploymentId, orderDetails) => {
  const { symbol, side, quantity, currentPrice } = orderDetails;

  // Check if deployment already has active position
  const positionsSnapshot = await db.ref(`users/${uid}/deployments/${deploymentId}/activePosition`).once('value');
  const activePosition = positionsSnapshot.val();

  if (activePosition) {
    logger.warn('Risk check failed: Active position exists', { deploymentId });
    return { allowed: false, reason: 'Active position already exists' };
  }

  // Check daily loss limit - use persisted value for reliability
  const today = new Date().toISOString().split('T')[0];
  const dailyPnLRef = db.ref(`users/${uid}/deployments/${deploymentId}/dailyPnL/${today}`);
  const dailyPnLSnapshot = await dailyPnLRef.once('value');
  let dailyPnL = dailyPnLSnapshot.val() || 0;

  // CRITICAL: Calculate potential loss and check if it would breach limit
  const maxDailyLoss = -500; // $500 max loss per day
  const estimatedTradeCost = quantity * currentPrice * 0.02; // Assume 2% potential loss per trade
  const potentialDailyPnL = dailyPnL - estimatedTradeCost;
  
  if (potentialDailyPnL < maxDailyLoss) {
    logger.warn('Risk check failed: Potential daily loss would exceed limit', { 
      currentPnL: dailyPnL, 
      potentialPnL: potentialDailyPnL,
      maxLoss: maxDailyLoss,
      today 
    });
    return { allowed: false, reason: 'Potential daily loss would exceed limit' };
  }

  // Check max position size
  const maxPositionSize = 100;
  if (quantity > maxPositionSize) {
    logger.warn('Risk check failed: Position size too large', { quantity });
    return { allowed: false, reason: 'Position size exceeds maximum' };
  }

  return { allowed: true };
};

export const updateActivePosition = async (uid, deploymentId, positionData) => {
  await db.ref(`users/${uid}/deployments/${deploymentId}/activePosition`).set(positionData);
};

export const clearActivePosition = async (uid, deploymentId) => {
  await db.ref(`users/${uid}/deployments/${deploymentId}/activePosition`).remove();
};
