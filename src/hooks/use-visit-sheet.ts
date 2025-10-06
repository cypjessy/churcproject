
import { useState, useCallback } from 'react';

export function useVisitSheet() {
  const [isOpen, setIsOpen] = useState(false);

  const openVisitSheet = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeVisitSheet = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleVisitSheetChange = useCallback((open: boolean) => {
    setIsOpen(open);
  }, []);

  return {
    isVisitSheetOpen: isOpen,
    openVisitSheet,
    closeVisitSheet,
    handleVisitSheetChange,
  };
}
