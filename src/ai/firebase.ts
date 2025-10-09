
import * as admin from 'firebase-admin';

let firestore: admin.firestore.Firestore;

// Initialize Firebase Admin SDK
// This code will run once when the module is first imported.
if (admin.apps.length === 0) {
  // When deployed, this will use the service account associated with the environment.
  // In local development, it will use the credentials from `gcloud auth application-default login`.
  admin.initializeApp();
}

// Get the firestore instance.
firestore = admin.firestore();

// The initialize function is no longer needed but kept for compatibility if other files call it.
function initialize() {
  // The logic has been moved outside to ensure it runs on module load.
}

export { initialize, firestore };
