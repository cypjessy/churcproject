'use client';

import { useState, useCallback, useMemo } from 'react';
import { GivingModal } from '@/components/giving-modal';
import { HeroSection } from '@/components/home/hero-section';
import { AboutSection } from '@/components/home/about-section';
import { ServicesSection } from '@/components/home/services-section';
import { MinistriesSection } from '@/components/home/ministries-section';
import { EventsSection } from '@/components/home/events-section';
import { SermonsSection } from '@/components/home/sermons-section';
import { TopicsSection } from '@/components/home/topics-section';
import { OracleTvSection } from '@/components/home/oracle-tv-section';
import { GivingSection } from '@/components/home/giving-section';

type GivingDetails = {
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

export default function Home() {
  const [givingModal, setGivingModal] = useState<GivingModalState>({
    isOpen: false,
    details: null
  });

  // Memoized giving details to prevent unnecessary re-renders
  const givingOptions = useMemo(() => ({
    general: {
      title: 'Partner With Us',
      description: 'Your generous gift helps us continue our mission of spreading hope and transforming lives. Here\'s how you can give via M-Pesa.',
      paybill: '843586',
      account: 'MOD',
      type: 'general' as const,
    },
    oracleTv: {
      title: 'Support Oracle TV',
      description: 'Your support helps us produce high-quality Christian content and expand our reach to touch more lives. Here\'s how you can give via M-Pesa.',
      paybill: '171133',
      account: 'ORACLE TV',
      type: 'oracle-tv' as const,
    }
  }), []);

  // Optimized modal handlers
  const openGivingModal = useCallback((type: 'general' | 'oracle-tv') => {
    setGivingModal({
      isOpen: true,
      details: type === 'general' ? givingOptions.general : givingOptions.oracleTv
    });
  }, [givingOptions]);

  const closeGivingModal = useCallback(() => {
    setGivingModal(prev => ({ ...prev, isOpen: false }));
  }, []);

  const handleOpenChange = useCallback((open: boolean) => {
    if (!open) {
      closeGivingModal();
    }
  }, [closeGivingModal]);

  // Memoized section props to prevent unnecessary re-renders
  const oracleTvProps = useMemo(() => ({
    onSupportClick: () => openGivingModal('oracle-tv')
  }), [openGivingModal]);

  const givingSectionProps = useMemo(() => ({
    onGiveClick: () => openGivingModal('general')
  }), [openGivingModal]);

  return (
    <>
      <GivingModal 
        open={givingModal.isOpen} 
        onOpenChange={handleOpenChange}
        title={givingModal.details?.title || ''}
        description={givingModal.details?.description || ''}
        paybill={givingModal.details?.paybill || ''}
        account={givingModal.details?.account || ''}
        givingType={givingModal.details?.type || 'general'}
      />
      
      <main className="min-h-screen">
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <MinistriesSection />
        <EventsSection />
        <SermonsSection />
        <TopicsSection />
        <OracleTvSection {...oracleTvProps} />
        <GivingSection {...givingSectionProps} />
      </main>
    </>
  );
}