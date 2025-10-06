
import { useState, useCallback } from 'react';

export type GivingDetails = {
  title: string;
  description: string;
  paybill: string;
  account: string;
  type: 'general' | 'oracle-tv';
};

type GivingModalState = {
  isOpen: boolean;
  details: GivingDetails | null;
};

export function useGivingModal() {
  const [givingModal, setGivingModal] = useState<GivingModalState>({
    isOpen: false,
    details: null
  });

  const openGivingModal = useCallback((details: GivingDetails) => {
    setGivingModal({
      isOpen: true,
      details
    });
  }, []);

  const closeGivingModal = useCallback(() => {
    setGivingModal(prev => ({ ...prev, isOpen: false }));
  }, []);

  const handleOpenChange = useCallback((open: boolean) => {
    if (!open) {
      closeGivingModal();
    }
  }, [closeGivingModal]);

  return {
    givingModal,
    openGivingModal,
    closeGivingModal,
    handleOpenChange
  };
}
