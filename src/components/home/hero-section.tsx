
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Calendar } from 'lucide-react';
import Image from 'next/image';
import { getImage } from '@/lib/placeholder-images';
import { motion } from 'framer-motion';

type HeroSectionProps = {
  onPlanVisitClick: () => void;
  onWatchOnlineClick: () => void;
};

// Constants extracted for better maintainability
const HERO_CONTENT = {
  title: "YOUR LIFE",
  highlightedTitle: "MATTERS TO GOD",
  description: "No matter where you are in your faith journey, you have a place here. Join us this weekend and experience life-changing community.",
  cta: {
    primary: "Find a Service",
    secondary: "Watch Online",
    tertiary: "Plan Your Visit"
  }
} as const;

// Base structured data object
const baseStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Church',
  name: 'Dr. Mark Keitany - A Place of Hope & Community',
  description: HERO_CONTENT.description,
  url: '',
  sameAs: [],
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Nakuru Nairobi Highway opposite Blankets Free Area',
    addressLocality: 'Nakuru',
    addressCountry: 'KE'
  }
};

export function HeroSection({ onPlanVisitClick, onWatchOnlineClick }: HeroSectionProps) {
  const [structuredData, setStructuredData] = useState(baseStructuredData);
  const heroBgImage = getImage('ministries-bg-desktop');
  
  // Performance monitoring & client-side setup
  useEffect(() => {
    // Set the URL for structured data only on the client to avoid hydration mismatch
    setStructuredData(prevData => ({
      ...prevData,
      url: window.location.origin
    }));

    if (typeof window !== 'undefined' && window.performance) {
      performance.mark('hero-section-mounted');
    }
  }, []);

  const trackInteraction = (action: string, properties?: Record<string, unknown>) => {
    // Replace with your analytics implementation
    console.log(`Hero Section Interaction: ${action}`, properties);
  };
  
  const handlePlanVisitClick = () => {
    trackInteraction('tertiary_cta_click');
    onPlanVisitClick();
  };

  const handleWatchOnlineClick = () => {
    trackInteraction('secondary_cta_click');
    onWatchOnlineClick();
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.8,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  };

  return (
    <>
      {/* Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      
      <section 
        id="home" 
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        aria-label="Church introduction and welcome"
      >
        {/* Background container */}
        <div className="absolute inset-0 z-0">
          <Image
            src={heroBgImage.imageUrl}
            alt={heroBgImage.description}
            fill
            className="object-cover"
            data-ai-hint={heroBgImage.imageHint}
            priority
          />
        
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-purple-900/20" />
        </div>

        {/* Text Overlay */}
        <motion.div 
          className="relative z-10 flex flex-col justify-center items-center text-white p-6 md:p-16 text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 
            className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight tracking-tight"
            variants={itemVariants}
          >
            {HERO_CONTENT.title}
            <motion.span 
              className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500"
              variants={itemVariants}
            >
              {HERO_CONTENT.highlightedTitle}
            </motion.span>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto leading-relaxed font-light text-white/90"
            variants={itemVariants}
          >
            {HERO_CONTENT.description}
          </motion.p>

          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            variants={itemVariants}
          >
             <Button 
              onClick={handlePlanVisitClick}
              size="lg"
              className="bg-white text-black hover:bg-white/90 px-8 py-6 text-lg rounded-full font-bold transition-all duration-200 hover:scale-105 shadow-2xl focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-transparent"
            >
              <Calendar className="mr-3 h-5 w-5" />
              {HERO_CONTENT.cta.tertiary}
            </Button>
            
            <Button 
              size="lg"
              variant="outline"
              onClick={handleWatchOnlineClick}
              className="border-2 border-white text-white bg-transparent hover:bg-white hover:text-black px-8 py-6 text-lg rounded-full font-bold transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-transparent"
            >
                <Play className="mr-3 h-5 w-5" />
                {HERO_CONTENT.cta.secondary}
            </Button>
          </motion.div>
        </motion.div>
      </section>
    </>
  );
}
