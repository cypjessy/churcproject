
'use client';

import { useCallback, useEffect } from 'react';
import { GivingModal } from '@/components/giving-modal';
import { useGivingAnalytics } from '@/hooks/use-giving-analytics';
import { useToast } from '@/hooks/use-toast';

interface EnhancedGivingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  paybill: string;
  account: string;
  givingType: 'general' | 'oracle-tv';
}

export function EnhancedGivingModal({ 
  open, 
  onOpenChange, 
  title, 
  description, 
  paybill, 
  account, 
  givingType 
}: EnhancedGivingModalProps) {
  const { trackGivingModalView, trackGivingDetailsCopy } = useGivingAnalytics();
  const { toast } = useToast();
  
  // Track modal interactions
  useEffect(() => {
    if (open) {
      trackGivingModalView(givingType);
    }
  }, [open, givingType, trackGivingModalView]);

  const handleCopy = useCallback(async (text: string, type: 'paybill' | 'account') => {
    try {
      await navigator.clipboard.writeText(text);
      trackGivingDetailsCopy(givingType, type);
      
      // Show success toast
      toast({
        title: 'Copied to clipboard!',
        description: `${type === 'paybill' ? 'Paybill number' : 'Account number'} has been copied.`,
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to copy text:', error);
      toast({
        title: 'Copy failed',
        description: 'Please manually select and copy the text.',
        variant: 'destructive',
        duration: 3000,
      });
    }
  }, [givingType, trackGivingDetailsCopy, toast]);

  const handleOpenChangeWithAnalytics = useCallback((newOpen: boolean) => {
    if (!newOpen) {
      // Track modal close
      if (typeof gtag !== 'undefined') {
        gtag('event', 'giving_modal_close', {
          event_category: 'engagement',
          event_label: givingType
        });
      }
    }
    onOpenChange(newOpen);
  }, [onOpenChange, givingType]);

  return (
    <GivingModal
      open={open}
      onOpenChange={handleOpenChangeWithAnalytics}
      title={title}
      description={description}
      paybill={paybill}
      account={account}
      onCopyPaybill={() => handleCopy(paybill, 'paybill')}
      onCopyAccount={() => handleCopy(account, 'account')}
    />
  );
}
