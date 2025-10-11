
'use client';

import { toast as sonnerToast } from 'sonner';
import { useCallback, useEffect, useRef } from 'react';

export function useToast() {
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
  }, []);

  const toast = useCallback(({ 
    title, 
    description, 
    variant = 'default',
    duration = 3000 
  }: {
    title: string;
    description?: string;
    variant?: 'default' | 'destructive';
    duration?: number;
  }) => {
    if (!isMounted.current) return; // ✅ Skip until mounted

    if (variant === 'destructive') {
      sonnerToast.error(title, {
        description,
        duration,
      });
    } else {
      sonnerToast.success(title, {
        description,
        duration,
      });
    }
  }, []); // Empty dependency array is correct here

  return { toast };
}
