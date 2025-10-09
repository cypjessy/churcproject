
'use client';

import { useMemo, useCallback } from 'react';
import { EnhancedGivingModal } from '@/components/enhanced-giving-modal';
import { HeroSection } from '@/components/home/hero-section';
import { AboutSection } from '@/components/home/about-section';
import { ServicesSection } from '@/components/home/services-section';
import { AppointmentStatusSection } from '@/components/home/appointment-status-section';
import { MinistriesSection } from '@/components/home/ministries-section';
import { EventsSection } from '@/components/home/events-section';
import { SermonsSection } from '@/components/home/sermons-section';
import { TopicsSection } from '@/components/home/topics-section';
import { OracleTvSection } from '@/components/home/oracle-tv-section';
import { GivingSection } from '@/components/home/giving-section';
import { useGivingModal } from '@/hooks/use-giving-modal';
import { useVisitSheet } from '@/hooks/use-visit-sheet';
import { VisitorForm } from '@/components/visitor-form';
import { useSocialsModal } from '@/hooks/use-socials-modal';
import { SocialsModal } from '@/components/socials-modal';
import { MinistryChatBubble } from '@/components/ministry-chat-bubble';
import { AppointmentFormSheet } from '@/components/appointment-form-sheet';
import { useAppointmentSheet } from '@/hooks/use-appointment-sheet';

export default function Home() {
  const { givingModal, openGivingModal, handleOpenChange: handleGivingModalChange } = useGivingModal();
  const { isVisitSheetOpen, openVisitSheet, handleVisitSheetChange } = useVisitSheet();
  const { isSocialsModalOpen, openSocialsModal, handleSocialsModalChange } = useSocialsModal();
  const { isAppointmentSheetOpen, handleAppointmentSheetChange } = useAppointmentSheet();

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

  const handleGiveClick = useCallback((type: 'general' | 'oracle-tv') => {
    openGivingModal(givingOptions[type]);
  }, [openGivingModal, givingOptions]);

  const oracleTvProps = useMemo(() => ({
    onSupportClick: () => handleGiveClick('oracle-tv')
  }), [handleGiveClick]);

  const givingSectionProps = useMemo(() => ({
    onGiveClick: () => handleGiveClick('general')
  }), [handleGiveClick]);

  return (
    <>
      {givingModal.isOpen && givingModal.details && (
        <EnhancedGivingModal
          open={givingModal.isOpen}
          onOpenChange={handleGivingModalChange}
          title={givingModal.details.title}
          description={givingModal.details.description}
          paybill={givingModal.details.paybill}
          account={givingModal.details.account}
          givingType={givingModal.details.type}
        />
      )}

      <VisitorForm 
        open={isVisitSheetOpen}
        onOpenChange={handleVisitSheetChange}
      />

      <AppointmentFormSheet
        open={isAppointmentSheetOpen}
        onOpenChange={handleAppointmentSheetChange}
      />

      <SocialsModal 
        open={isSocialsModalOpen}
        onOpenChange={handleSocialsModalChange}
      />
      
      <main className="min-h-screen">
        <HeroSection onPlanVisitClick={openVisitSheet} onWatchOnlineClick={openSocialsModal} />
        <AboutSection />
        <ServicesSection />
        <AppointmentStatusSection />
        <MinistriesSection />
        <EventsSection />
        <SermonsSection />
        <TopicsSection />
        <OracleTvSection {...oracleTvProps} />
        <GivingSection {...givingSectionProps} />
      </main>
      <MinistryChatBubble />
    </>
  );
}
