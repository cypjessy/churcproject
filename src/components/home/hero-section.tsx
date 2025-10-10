
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { VolumeX, Volume2, Play, Calendar } from 'lucide-react';
import Image from 'next/image';
import { getImage } from '@/lib/placeholder-images';
import { useMediaQuery } from '@/hooks/use-media-query';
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
  name: 'Your Church Name',
  description: HERO_CONTENT.description,
  url: '',
  sameAs: [],
  address: {
    '@type': 'PostalAddress',
    // Add your church address here
  }
};

export function HeroSection({ onPlanVisitClick, onWatchOnlineClick }: HeroSectionProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [playVideo, setPlayVideo] = useState(false);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [structuredData, setStructuredData] = useState(baseStructuredData);
  const desktopHeroImage = getImage('ministries-bg-desktop');
  const mobileHeroImage = getImage('ministries-bg-mobile');
  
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

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
    trackInteraction('mute_toggle', { muted: !isMuted });
  };

  const handleMuteKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleMuteToggle();
    }
  };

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
  
  const videoId = "ZrQ-Blqloac";
  const videoUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=${videoId}&controls=0&showinfo=0&autohide=1&modestbranding=1&playsinline=1`;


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
          {isMobile ? (
            <div className="video-background">
              {playVideo ? (
                  <iframe
                      src={videoUrl}
                      title="YouTube video player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                  ></iframe>
              ) : (
                <div className="relative h-full w-full">
                  <Image
                      src={mobileHeroImage.imageUrl}
                      alt={mobileHeroImage.description}
                      fill
                      className="object-cover"
                      data-ai-hint={mobileHeroImage.imageHint}
                      priority
                      placeholder="blur"
                      blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/8+uOAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAIklEQVR4nGO49/v3////z4ADgASb+/v3gUhiY2PjPz8/AABA8gQyDB02kwAAAABJRU5ErkJggg=="
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <button
                      onClick={() => setPlayVideo(true)}
                      className="bg-black/50 text-white p-4 rounded-full transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white"
                      aria-label="Play background video"
                    >
                      <Play className="h-10 w-10" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Image
                src={desktopHeroImage.imageUrl}
                alt={desktopHeroImage.description}
                fill
                className="object-cover"
                data-ai-hint={desktopHeroImage.imageHint}
                priority
            />
          )}
        
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-purple-900/20" />
        </div>

        {/* Text Overlay */}
        <motion.div 
          className="absolute inset-0 flex flex-col justify-center items-center text-white p-6 md:p-16 text-center bg-black/20 translate-y-[40px] md:translate-y-0"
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

        {/* Mute Button */}
       {isMobile && playVideo && (
          <motion.button 
              onClick={handleMuteToggle}
              onKeyPress={handleMuteKeyPress}
              className="absolute bottom-8 right-8 z-20 bg-black/40 text-white rounded-full p-3 hover:bg-black/60 transition-all duration-200 backdrop-blur-sm border border-white/20 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-transparent"
              aria-label={isMuted ? 'Unmute background video' : 'Mute background video'}
              aria-pressed={!isMuted}
              tabIndex={0}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1, duration: 0.5 }}
            >
              {isMuted ? (
                <VolumeX className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Volume2 className="h-6 w-6" aria-hidden="true" />
              )}
            </motion.button>
       )}
      </section>
    </>
  );
}
