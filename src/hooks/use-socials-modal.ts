
'use client';

import { useState, useCallback } from 'react';

export function useSocialsModal() {
  const [isOpen, setIsOpen] = useState(false);

  const openSocialsModal = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeSocialsModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleSocialsModalChange = useCallback((open: boolean) => {
    setIsOpen(open);
  }, []);

  return {
    isSocialsModalOpen: isOpen,
    openSocialsModal,
    closeSocialsModal,
    handleSocialsModalChange,
  };
}
