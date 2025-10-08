
'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase/index';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  // The services are now initialized directly in the index file on client-side load.
  // We just need to get them here.
  const { firebaseApp, auth, firestore } = initializeFirebase();

  // We should only render the provider if the services are available (i.e., on the client)
  if (!firebaseApp || !auth || !firestore) {
    // Render nothing or a loader on the server
    return <>{children}</>;
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseApp}
      auth={auth}
      firestore={firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
