
'use client';

import { useState, useCallback } from 'react';

export function useAppointmentSheet() {
  const [isOpen, setIsOpen] = useState(false);

  const openAppointmentSheet = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeAppointmentSheet = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleAppointmentSheetChange = useCallback((open: boolean) => {
    setIsOpen(open);
  }, []);

  return {
    isAppointmentSheetOpen: isOpen,
    openAppointmentSheet,
    closeAppointmentSheet,
    handleAppointmentSheetChange,
  };
}
