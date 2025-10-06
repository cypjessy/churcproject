
'use client';

import { useCallback } from 'react';

declare const gtag: Function;

export function useChatAnalytics() {
  const trackChatView = useCallback((chatId: string, messageCount: number) => {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'chat_view', {
        event_category: 'admin',
        event_label: chatId,
        value: messageCount
      });
    }

    if (process.env.NODE_ENV === 'development') {
      console.log(`Chat viewed: ${chatId} with ${messageCount} messages`);
    }
  }, []);

  const trackChatMarkedRead = useCallback((chatId: string) => {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'chat_marked_read', {
        event_category: 'admin',
        event_label: chatId
      });
    }
  }, []);

  const trackChatError = useCallback((chatId: string, error: string) => {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'exception', {
        description: `Chat error on ID ${chatId}: ${error}`,
        fatal: false
      });
    }
  }, []);

  return {
    trackChatView,
    trackChatMarkedRead,
    trackChatError
  };
}
