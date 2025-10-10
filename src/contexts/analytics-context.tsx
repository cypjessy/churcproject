
'use client';

import React, { createContext, useContext, ReactNode } from 'react';

// Placeholder for analytics context
const AnalyticsContext = createContext(undefined);

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  // In a real app, you would initialize and manage your analytics instance here
  const analytics = {
    track: (eventName: string, properties: object) => {
      console.log(`[Analytics Tracked]: ${eventName}`, properties);
    }
  };
  
  return (
    <AnalyticsContext.Provider value={analytics}>
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (context === undefined) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
}
