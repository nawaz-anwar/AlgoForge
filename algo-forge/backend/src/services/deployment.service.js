import { db } from '../config/firebaseAdmin.js';
import { startLiveEngine } from './liveEngine.service.js';

export const createDeployment = async (uid, deploymentData) => {
  const { strategyId, brokerId, symbol, timeframe } = deploymentData;

  const deploymentRef = db.ref(`users/${uid}/deployments`).push();
  
  await deploymentRef.set({
    strategyId,
    brokerId,
    symbol,
    timeframe,
    status: 'active',
    createdAt: Date.now()
  });

  startLiveEngine();

  return { deploymentId: deploymentRef.key, status: 'active' };
};

export const stopDeployment = async (uid, deploymentId) => {
  await db.ref(`users/${uid}/deployments/${deploymentId}/status`).set('stopped');
  return { message: 'Deployment stopped' };
};

export const getDeployments = async (uid) => {
  const snapshot = await db.ref(`users/${uid}/deployments`).once('value');
  const deployments = [];
  
  snapshot.forEach(child => {
    deployments.push({
      deploymentId: child.key,
      ...child.val()
    });
  });

  return deployments;
};
