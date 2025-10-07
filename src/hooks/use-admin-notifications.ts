
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, Timestamp } from 'firebase/firestore';
import { Bell, Bot, CalendarClock, UserCheck, Home, Clapperboard } from 'lucide-react';

interface NotificationState {
  show: boolean;
  title: string;
  description: string;
  icon: React.ElementType;
}

const initialNotificationState: NotificationState = {
  show: false,
  title: '',
  description: '',
  icon: Bell,
};

// Generic hook to watch a collection and trigger a callback for new documents
function useCollectionWatcher<T extends { id: string }>(
  collectionName: string,
  onNewItem: (item: T) => void
) {
  const firestore = useFirestore();
  const collectionQuery = query(collection(firestore, collectionName));
  const { data, isLoading } = useCollection<T>(collectionQuery);
  const processedIds = useRef(new Set<string>());

  useEffect(() => {
    // On initial load, populate the set of known IDs without triggering notifications
    if (isLoading) return;
    if (data && processedIds.current.size === 0) {
      data.forEach(item => processedIds.current.add(item.id));
    }
  }, [data, isLoading]);

  useEffect(() => {
    if (!data || isLoading) return;

    data.forEach(item => {
      if (!processedIds.current.has(item.id)) {
        onNewItem(item);
        processedIds.current.add(item.id);
      }
    });
  }, [data, isLoading, onNewItem]);
}

export function useAdminNotifications() {
  const [notification, setNotification] = useState<NotificationState>(initialNotificationState);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const closeNotification = useCallback(() => {
    setNotification(prev => ({ ...prev, show: false }));
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  }, []);

  const triggerNotification = useCallback((title: string, description: string, icon: React.ElementType) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setNotification({ show: true, title, description, icon });
    timerRef.current = setTimeout(closeNotification, 5000);
  }, [closeNotification]);

  // Watch each collection
  useCollectionWatcher<{ id: string; firstMessage: string }>('chats', item => {
    triggerNotification('New AI Chat Started', item.firstMessage, Bot);
  });

  useCollectionWatcher<{ id: string; name: string }>('appointments', item => {
    triggerNotification('New Appointment Request', `From: ${item.name}`, CalendarClock);
  });

  useCollectionWatcher<{ id: string; name: string }>('visits', item => {
    triggerNotification('New Visit Planned', `By: ${item.name}`, UserCheck);
  });

  useCollectionWatcher<{ id: string; groupName: string }>('homeChurches', item => {
    triggerNotification('New Home Church Registered', `Group: ${item.groupName}`, Home);
  });

  useCollectionWatcher<{ id: string; title: string }>('sermons', item => {
    triggerNotification('New Sermon Added', `Title: ${item.title}`, Clapperboard);
  });
  
  useEffect(() => {
      return () => {
          if (timerRef.current) {
              clearTimeout(timerRef.current);
          }
      }
  }, []);

  return { notification, closeNotification };
}
