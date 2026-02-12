import crypto from 'crypto';

export const generateSignature = (method, timestamp, path, queryString, body, apiSecret) => {
  const message = method + timestamp + path + queryString + body;
  return crypto.createHmac('sha256', apiSecret).update(message).digest('hex');
};

export const createHeaders = (apiKey, signature, timestamp) => {
  return {
    'api-key': apiKey,
    'signature': signature,
    'timestamp': timestamp,
    'Content-Type': 'application/json'
  };
};
