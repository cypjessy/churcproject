
import * as admin from 'firebase-admin';

let firestore: admin.firestore.Firestore;

// Initialize Firebase Admin SDK
if (admin.apps.length === 0) {
  admin.initializeApp();
}
firestore = admin.firestore();

// This function is now just for exporting the initialized instance.
function initialize() {
  // The logic has been moved outside to ensure it runs on module load.
}

export { initialize, firestore };
