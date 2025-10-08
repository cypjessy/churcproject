'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { VolumeX, Volume2, Play, Calendar } from 'lucide-react';
import Image from 'next/image';
import { getImage } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

type HeroSectionProps = {
  onPlanVisitClick: () => void;
};

export function HeroSection({ onPlanVisitClick }: HeroSectionProps) {
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLIFrameElement>(null);
  
  const VIDEO_CONFIG = {
    desktop: 'YCGV4FiF1CA',
    mobile: 'ZrQ-Blqloac',
    params: 'autoplay=1&loop=1&controls=0&modestbranding=1&rel=0&vq=hd1080&playsinline=1'
  } as const;
  
  const videoId = VIDEO_CONFIG.mobile;
  const videoSrc = `https://www.youtube.com/embed/${videoId}?${VIDEO_CONFIG.params}&mute=${isMuted ? 1 : 0}&playlist=${videoId}`;
  
  const desktopImage = getImage('ministries-bg-desktop');
  
  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  return (
      <section 
        id="home" 
        className="relative min-h-screen flex items-center pb-20 md:items-center md:pb-0 justify-center overflow-hidden"
        aria-label="Church introduction and welcome"
      >
        <div className="absolute inset-0">
            {/* Desktop Image Background */}
            <div className="hidden md:block w-full h-full">
              <Image
                src={desktopImage.imageUrl}
                alt={desktopImage.description}
                fill
                className="object-cover"
                priority
                data-ai-hint={desktopImage.imageHint}
              />
            </div>
            
            {/* Mobile Video Background */}
            <div className="block md:hidden absolute inset-0">
               <div className="relative w-full h-full overflow-hidden">
                <iframe
                    ref={videoRef}
                    className="absolute top-1/2 left-1/2 w-full h-full min-w-[177.77vh] min-h-[100vw] transform -translate-x-1/2 -translate-y-1/2"
                    src={videoSrc}
                    allow="autoplay; fullscreen; encrypted-media"
                    title={`Church worship background video - mobile`}
                    style={{ pointerEvents: 'none' }}
                  />
              </div>
            </div>
          
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-purple-900/20" />
        </div>

        <div className="relative z-10 text-center text-white px-6 max-w-6xl mx-auto">
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight tracking-tight">
            YOUR LIFE
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              MATTERS TO GOD
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto leading-relaxed font-light text-white/90">
            No matter where you are in your faith journey, you have a place here. 
            Join us this weekend and experience life-changing community.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Button 
              onClick={onPlanVisitClick}
              size="lg"
              className="bg-white text-black hover:bg-white/90 px-12 py-6 text-lg rounded-full font-bold transition-all duration-200 hover:scale-105 shadow-2xl"
            >
              <Calendar className="mr-3 h-5 w-5" />
              Find a Service
            </Button>
            
            <Button 
              asChild
              size="lg"
              variant="outline"
              className="border-2 border-white text-white bg-transparent hover:bg-white hover:text-black px-12 py-6 text-lg rounded-full font-bold transition-all duration-200 hover:scale-105"
            >
              <Link href="/watch-online">
                <Play className="mr-3 h-5 w-5" />
                Watch Online
              </Link>
            </Button>
          </div>

        </div>

        <button 
            onClick={handleMuteToggle}
            className="absolute bottom-8 right-8 z-20 bg-black/40 text-white rounded-full p-3 hover:bg-black/60 transition-all duration-200 backdrop-blur-sm border border-white/20 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-transparent md:hidden"
            aria-label={isMuted ? 'Unmute background video' : 'Mute background video'}
            aria-pressed={!isMuted}
          >
            {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
        </button>
      </section>
  );
}