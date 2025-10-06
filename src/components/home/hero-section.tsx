'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { VolumeX, Volume2 } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';

type HeroSectionProps = {
  onPlanVisitClick: () => void;
};

export function HeroSection({ onPlanVisitClick }: HeroSectionProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const videoId = isDesktop ? '22ZboXarzTA' : 'ZrQ-Blqloac';
  const videoSrc = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=${videoId}&controls=0&showinfo=0&modestbranding=1&rel=0`;

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  if (!hasMounted) {
    return (
      <section id="home" className="hero">
        <div className="content relative z-10 flex flex-col items-center justify-center text-center px-4 text-white h-full">
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative z-10">
            <h1
              className="text-5xl md:text-7xl font-extrabold leading-tight mb-4 tracking-wide"
              style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.7)' }}
            >
              Welcome Home
            </h1>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="hero">
      <div className="video-background">
        <iframe
            key={`${videoId}-${isMuted}`} // Force re-render on video or mute change
            className="absolute top-0 left-0 w-full h-full object-cover"
            src={videoSrc}
            allow="autoplay; fullscreen"
            title="background-video"
            loading="lazy"
        ></iframe>
      </div>
      <div className="content relative z-10 flex flex-col items-center justify-center text-center px-4 text-white h-full">
        <div className="absolute inset-0 bg-black/60" />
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
            <Button size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105" onClick={onPlanVisitClick}>
              Plan Your Visit
            </Button>
            <Button asChild size="lg" variant="outline" className="px-10 py-4 h-auto text-lg rounded-full border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground transition-transform hover:scale-105">
              <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">Watch Online</Link>
            </Button>
          </div>
        </div>
      </div>
       <button 
          onClick={handleMuteToggle} 
          className="absolute bottom-6 right-6 z-20 bg-black/30 text-white rounded-full p-2 hover:bg-black/50 transition-colors"
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
      >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>
    </section>
  );
}