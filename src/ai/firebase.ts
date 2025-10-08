
import * as admin from 'firebase-admin';

let firestore: admin.firestore.Firestore | undefined;

function initialize() {
  if (admin.apps.length === 0) {
    admin.initializeApp();
  }
  firestore = admin.firestore();
}

export { initialize, firestore };
