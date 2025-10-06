
'use client';

import { useCallback } from 'react';

declare const gtag: Function;

export function useChatPerformance(chatId: string) {
  const trackMessageLoadTime = useCallback((startTime: number, messageCount: number) => {
    const loadTime = Date.now() - startTime;
    
    if (typeof gtag !== 'undefined') {
      gtag('event', 'timing_complete', {
        name: 'chat_messages_load',
        value: loadTime,
        event_category: 'Performance',
        event_label: chatId,
        value: messageCount
      });
    }

    if (process.env.NODE_ENV === 'development') {
      console.log(`Chat ${chatId} loaded ${messageCount} messages in ${loadTime}ms`);
    }
  }, [chatId]);

  return { trackMessageLoadTime };
}
