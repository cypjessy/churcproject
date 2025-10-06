
'use client';

import { useCallback } from 'react';
import { toast as sonnerToast } from 'sonner';

export function useToast() {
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
  }, []);

  return { toast };
}
