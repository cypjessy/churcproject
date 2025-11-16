
'use client';

import { useMemo, useCallback } from 'react';
import { EnhancedGivingModal } from '@/components/enhanced-giving-modal';
import { HeroSection } from '@/components/home/hero-section';
import { AboutSection } from '@/components/home/about-section';
import { ServicesSection } from '@/components/home/services-section';
import { AppointmentStatusSection } from '@/components/home/appointment-status-section';
import { MinistriesSection } from '@/components/home/ministries-section';
import { EventsSection } from '@/components/home/events-section';
import { LatestSermonSection } from '@/components/home/latest-sermon-section';
import { TopicsSection } from '@/components/home/topics-section';
import { OracleTvSection } from '@/components/home/oracle-tv-section';
import { GivingSection } from '@/components/home/giving-section';
import { useGivingModal } from '@/hooks/use-giving-modal';
import { useVisitSheet } from '@/hooks/use-visit-sheet';
import { VisitorForm } from '@/components/visitor-form';
import { useSocialsModal } from '@/hooks/use-socials-modal';
import { SocialsModal } from '@/components/socials-modal';
import { useRouter } from 'next/navigation';
import { MotionSection } from '@/components/motion-section';
import { GallerySection } from '@/components/home/gallery-section';
import { MinistryChatBubble } from '@/components/ministry-chat-bubble';
import { LiveBanner } from '@/components/home/live-banner';

export default function Home() {
  const { givingModal, openGivingModal, handleOpenChange: handleGivingModalChange } = useGivingModal();
  const { isVisitSheetOpen, openVisitSheet, handleVisitSheetChange } = useVisitSheet();
  const { isSocialsModalOpen, openSocialsModal, handleSocialsModalChange } = useSocialsModal();
  const router = useRouter();

  const givingOptions = useMemo(() => ({
    general: {
      title: 'Partner With Us',
      description: 'Your generous gift helps us continue our mission of spreading hope and transforming lives. Here\'s how you can give via M-Pesa.',
      paybill: '843586',
      account: 'MOD',
      type: 'general' as const,
    },
  }), []);

  const handleGiveClick = useCallback((type: 'general') => {
    openGivingModal(givingOptions[type]);
  }, [openGivingModal, givingOptions]);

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

      <SocialsModal 
        open={isSocialsModalOpen}
        onOpenChange={handleSocialsModalChange}
      />

      <MinistryChatBubble onPlanVisitClick={openVisitSheet} />
      
      <main className="min-h-screen">
        <LiveBanner />
        <HeroSection onPlanVisitClick={openVisitSheet} onWatchOnlineClick={openSocialsModal} />
        <AboutSection />
        <MotionSection>
          <ServicesSection />
        </MotionSection>
        <MotionSection>
          <AppointmentStatusSection />
        </MotionSection>
        <MotionSection>
          <MinistriesSection />
        </MotionSection>
        <MotionSection>
          <EventsSection />
        </MotionSection>
        <MotionSection>
          <LatestSermonSection />
        </MotionSection>
        <MotionSection>
          <TopicsSection />
        </MotionSection>
        <MotionSection>
          <GallerySection />
        </MotionSection>
        <MotionSection>
          <OracleTvSection />
        </MotionSection>
        <MotionSection>
          <GivingSection {...givingSectionProps} />
        </MotionSection>
      </main>
    </>
  );
}
