// src/firebase/server.ts
import * as admin from 'firebase-admin';

// Check if the app is already initialized to prevent re-initialization
if (!admin.apps.length) {
  try {
    // When deployed, this will use the service account associated with the environment.
    // In local development, it will use the credentials from `gcloud auth application-default login`.
    admin.initializeApp();
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

export const firestore = admin.firestore();
