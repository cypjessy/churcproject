
'use client';

import { useState } from 'react';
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
};

export default function Home() {
  const [givingDetails, setGivingDetails] = useState<GivingDetails | null>(null);

  const generalGiving: GivingDetails = {
    title: 'Partner With Us',
    description: 'Your generous gift helps us continue our mission. Here’s how you can give via M-Pesa.',
    paybill: '843586',
    account: 'MOD',
  };
  
  const oracleTvGiving: GivingDetails = {
    title: 'Support Oracle TV',
    description: 'Your support helps us produce high-quality content and expand our reach. Here’s how you can give via M-Pesa.',
    paybill: '171133',
    account: 'ORACLE TV',
  };


  return (
    <>
      <GivingModal 
        open={!!givingDetails} 
        onOpenChange={() => setGivingDetails(null)}
        title={givingDetails?.title || ''}
        description={givingDetails?.description || ''}
        paybill={givingDetails?.paybill || ''}
        account={givingDetails?.account || ''}
      />
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <MinistriesSection />
      <EventsSection />
      <SermonsSection />
      <TopicsSection />
      <OracleTvSection onSupportClick={() => setGivingDetails(oracleTvGiving)} />
      <GivingSection onGiveClick={() => setGivingDetails(generalGiving)} />
    </>
  );
}
