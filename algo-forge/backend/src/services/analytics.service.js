import { db } from '../config/firebaseAdmin.js';

export const getTrades = async (uid, filters = {}) => {
  let query = db.ref(`users/${uid}/trades`);

  if (filters.deploymentId) {
    query = query.orderByChild('deploymentId').equalTo(filters.deploymentId);
  }

  const snapshot = await query.once('value');
  const trades = [];
  
  snapshot.forEach(child => {
    trades.push({
      tradeId: child.key,
      ...child.val()
    });
  });

  return trades.sort((a, b) => b.timestamp - a.timestamp);
};

export const getAnalytics = async (uid) => {
  const tradesSnapshot = await db.ref(`users/${uid}/trades`).once('value');
  
  let totalPnL = 0;
  let totalTrades = 0;
  let winningTrades = 0;

  tradesSnapshot.forEach(child => {
    const trade = child.val();
    if (trade.pnl !== undefined) {
      totalPnL += parseFloat(trade.pnl);
      totalTrades++;
      if (trade.pnl > 0) winningTrades++;
    }
  });

  const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

  return {
    totalPnL: totalPnL.toFixed(2),
    totalTrades,
    winRate: winRate.toFixed(2),
    winningTrades,
    losingTrades: totalTrades - winningTrades
  };
};
