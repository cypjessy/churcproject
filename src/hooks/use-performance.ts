
'use client';

import { useEffect } from 'react';

export function usePerformanceMonitoring() {
  useEffect(() => {
    const trackPerformance = () => {
      if (typeof window !== 'undefined' && 'performance' in window) {
        const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        if (navigationTiming) {
          const loadTime = navigationTiming.loadEventEnd - navigationTiming.navigationStart;
          const domContentLoaded = navigationTiming.domContentLoadedEventEnd - navigationTiming.navigationStart;
          
          // Track performance metrics
          if (typeof gtag !== 'undefined') {
            gtag('event', 'timing_complete', {
              name: 'page_load',
              value: Math.round(loadTime),
              event_category: 'Performance'
            });

            gtag('event', 'timing_complete', {
              name: 'dom_content_loaded',
              value: Math.round(domContentLoaded),
              event_category: 'Performance'
            });
          }

          if (process.env.NODE_ENV === 'development') {
            console.log(`Page loaded in: ${Math.round(loadTime)}ms`);
            console.log(`DOM content loaded in: ${Math.round(domContentLoaded)}ms`);
          }
        }
      }
    };

    // Track initial load
    if (document.readyState === 'complete') {
      trackPerformance();
    } else {
      window.addEventListener('load', trackPerformance);
    }

    return () => {
      window.removeEventListener('load', trackPerformance);
    };
  }, []);
}
