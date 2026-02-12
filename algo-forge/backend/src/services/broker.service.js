import { db } from '../config/firebaseAdmin.js';
import { encrypt, decrypt } from '../utils/encryption.js';
import { DeltaBroker } from '../brokers/DeltaBroker.js';

export const saveBroker = async (uid, brokerData) => {
  const { brokerName, apiKey, apiSecret } = brokerData;
  
  const encryptedKey = encrypt(apiKey);
  const encryptedSecret = encrypt(apiSecret);

  const brokerRef = db.ref(`users/${uid}/brokers`).push();
  
  await brokerRef.set({
    brokerName,
    apiKeyEncrypted: encryptedKey,
    apiSecretEncrypted: encryptedSecret,
    createdAt: Date.now()
  });

  return { brokerId: brokerRef.key, brokerName };
};

export const getBrokers = async (uid) => {
  const snapshot = await db.ref(`users/${uid}/brokers`).once('value');
  const brokers = [];
  
  snapshot.forEach(child => {
    brokers.push({
      brokerId: child.key,
      brokerName: child.val().brokerName,
      createdAt: child.val().createdAt
    });
  });

  return brokers;
};

export const getBrokerInstance = async (uid, brokerId) => {
  const snapshot = await db.ref(`users/${uid}/brokers/${brokerId}`).once('value');
  const broker = snapshot.val();
  
  if (!broker) {
    throw new Error('Broker not found');
  }

  const apiKey = decrypt(broker.apiKeyEncrypted);
  const apiSecret = decrypt(broker.apiSecretEncrypted);

  if (broker.brokerName === 'Delta Exchange') {
    return new DeltaBroker(apiKey, apiSecret);
  }

  throw new Error('Unsupported broker');
};

export const deleteBroker = async (uid, brokerId) => {
  await db.ref(`users/${uid}/brokers/${brokerId}`).remove();
  return { message: 'Broker deleted successfully' };
};
