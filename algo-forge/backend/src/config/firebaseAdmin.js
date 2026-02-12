import admin from 'firebase-admin';
import { config } from './env.js';

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: config.firebase.projectId,
    privateKey: config.firebase.privateKey,
    clientEmail: config.firebase.clientEmail
  }),
  databaseURL: `https://${config.firebase.projectId}-default-rtdb.firebaseio.com`
});

export const auth = admin.auth();
export const db = admin.database();
export default admin;
