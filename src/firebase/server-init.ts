
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

// IMPORTANT: Path to your service account key file
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

let firestore: ReturnType<typeof getFirestore>;
let auth: ReturnType<typeof getAuth>;

// Singleton pattern to initialize Firebase Admin SDK
if (!getApps().length) {
  initializeApp({
    credential: serviceAccount ? cert(serviceAccount) : undefined,
    // Add your databaseURL here if you have a Realtime Database
    // databaseURL: 'https://<DATABASE_NAME>.firebaseio.com'
  });
}

firestore = getFirestore();
auth = getAuth();

export function initializeFirebase() {
  return { firestore, auth };
}
