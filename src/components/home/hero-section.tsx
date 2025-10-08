'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { VolumeX, Volume2 } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import Image from 'next/image';

type HeroSectionProps = {
  onPlanVisitClick: () => void;
};

const VIDEO_CONFIG = {
  desktop: 'YCGV4FiF1CA',
  mobile: 'ZrQ-Blqloac',
  params: 'autoplay=1&loop=1&controls=0&modestbranding=1&rel=0&vq=hd1080'
} as const;


export function HeroSection({ onPlanVisitClick }: HeroSectionProps) {
  const [isMuted, setIsMuted] = useState(true);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [hasMounted, setHasMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);
  
  const videoId = isDesktop ? VIDEO_CONFIG.desktop : VIDEO_CONFIG.mobile;
  const videoSrc = `https://www.youtube.com/embed/${videoId}?${VIDEO_CONFIG.params}&mute=${isMuted ? 1 : 0}&playlist=${videoId}`;
  const thumbnailSrc = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;


  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  return (
    <section 
      id="home"
      aria-label="Church introduction and welcome"
      className="hero"
    >
      <div className="video-background">
        {/* Static thumbnail for instant background */}
        <Image
          src={thumbnailSrc}
          alt="Church worship service"
          fill
          className="object-cover"
          priority
        />
        {/* YouTube Iframe loads on top */}
        {hasMounted && (
          <iframe
            className="absolute top-0 left-0 w-full h-full object-cover"
            src={videoSrc}
            allow="autoplay; fullscreen"
            title="background-video"
            key={videoId} // Re-renders iframe when videoId changes
            onLoad={() => setIsLoading(false)}
            onError={() => setHasError(true)}
          ></iframe>
        )}

        {/* Loading Spinner */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          </div>
        )}
      </div>
      <div className="content relative z-10 flex flex-col items-center justify-center text-center px-4 text-white h-full">
        <div className="absolute inset-0 bg-black/60 md:hidden" />
        <div className="relative z-10">
          <h1
            className="text-5xl md:text-7xl font-extrabold leading-tight mb-4 tracking-wide"
            style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.7)' }}
          >
            Welcome Home
          </h1>
          <p
            className="text-xl md:text-2xl mb-8 font-light max-w-3xl mx-auto"
            style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.7)' }}
          >
            Experience God&apos;s love, find your purpose, and connect with a vibrant community of believers.
          </p>
          <div className="space-y-4 sm:space-y-0 sm:space-x-6">
            <Button size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 hover:scale-105" onClick={onPlanVisitClick}>
              Plan Your Visit
            </Button>
            <Button asChild size="lg" variant="outline" className="px-10 py-4 h-auto text-lg rounded-full border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-105">
              <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">Watch Online</Link>
            </Button>
          </div>
        </div>
      </div>
       <button 
          onClick={handleMuteToggle} 
          className="absolute bottom-6 right-6 z-20 bg-black/30 text-white rounded-full p-2 hover:bg-black/50 transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-transparent"
          aria-label={isMuted ? 'Unmute background video' : 'Mute background video'}
          aria-pressed={!isMuted}
      >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>
    </section>
  );
}
