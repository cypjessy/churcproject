
'use client';

import { useCallback } from 'react';

declare const gtag: Function;

export function useGivingAnalytics() {
  const trackGivingModalView = useCallback((givingType: 'general' | 'oracle-tv') => {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'view_giving_modal', {
        event_category: 'engagement',
        event_label: givingType,
      });
    }
  }, []);

  const trackGivingDetailsCopy = useCallback((givingType: 'general' | 'oracle-tv', contentType: 'paybill' | 'account') => {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'copy_giving_details', {
        event_category: 'engagement',
        event_label: `${givingType}_${contentType}`,
      });
    }
  }, []);

  return { trackGivingModalView, trackGivingDetailsCopy };
}
