'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { VolumeX, Volume2, Play, Calendar, MapPin, Clock, ChevronDown } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import Image from 'next/image';
import { getImage } from '@/lib/placeholder-images';

type HeroSectionProps = {
  onPlanVisitClick: () => void;
};

const VIDEO_CONFIG = {
  desktop: 'YCGV4FiF1CA',
  mobile: 'ZrQ-Blqloac',
  params: 'autoplay=1&loop=1&controls=0&modestbranding=1&rel=0&vq=hd1080&playsinline=1'
} as const;


export function HeroSection({ onPlanVisitClick }: HeroSectionProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const videoRef = useRef<HTMLIFrameElement>(null);
  
  const isDesktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    setHasMounted(true);
    
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const videoId = isDesktop ? VIDEO_CONFIG.desktop : VIDEO_CONFIG.mobile;
  const videoSrc = `https://www.youtube.com/embed/${videoId}?${VIDEO_CONFIG.params}&mute=${isMuted ? 1 : 0}&playlist=${videoId}`;
  
  const desktopImage = getImage('ministries-bg-desktop');
  const mobileThumbnail = `https://img.youtube.com/vi/${VIDEO_CONFIG.mobile}/maxresdefault.jpg`;
  
  const serviceTimes = [
    { campus: 'Main Campus', times: ['Sundays 9:00 AM', 'Sundays 11:00 AM'] },
    { campus: 'Downtown', times: ['Sundays 10:30 AM'] },
    { campus: 'Westside', times: ['Saturdays 6:00 PM', 'Sundays 10:00 AM'] }
  ];

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  const scrollToNext = () => {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
  };

  useEffect(() => {
    if (hasMounted) {
      setIframeLoaded(false);
    }
  }, [videoId, hasMounted]);

  return (
    <>
      <section 
        id="home" 
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        aria-label="Church introduction and welcome"
      >
        <div className="absolute inset-0">
          {hasMounted && !isDesktop ? (
            <>
              {/* Mobile Fallback Thumbnail */}
              <Image
                src={mobileThumbnail}
                alt="Church worship service"
                fill
                className={`object-cover transition-opacity duration-500 ${
                  iframeLoaded ? 'opacity-0' : 'opacity-100'
                }`}
                priority
              />
              {/* Responsive container for mobile video */}
              <div className="absolute top-1/2 left-1/2 w-[177.77vh] min-w-full min-h-[56.25vw] h-full -translate-x-1/2 -translate-y-1/2">
                <iframe
                    ref={videoRef}
                    className="absolute top-0 left-0 w-full h-full"
                    src={videoSrc}
                    allow="autoplay; fullscreen; encrypted-media"
                    title={`Church worship background video - mobile`}
                    style={{ pointerEvents: 'none' }}
                    onLoad={() => setIframeLoaded(true)}
                  />
              </div>
            </>
          ) : (
             <Image
              src={desktopImage.imageUrl}
              alt={desktopImage.description}
              fill
              className="object-cover"
              priority
              data-ai-hint={desktopImage.imageHint}
            />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-purple-900/20" />
        </div>

        <nav className={`absolute top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-black/90 backdrop-blur-md py-4' : 'bg-transparent py-8'
        }`}>
          <div className="container mx-auto px-6 flex justify-between items-center">
            <div className="text-white font-bold text-2xl tracking-wide">
              NewLife<span className="text-blue-400">Church</span>
            </div>
            
            {isDesktop && (
              <div className="flex items-center space-x-8">
                <Link href="#about" className="text-white/90 hover:text-white transition-colors font-medium">
                  About
                </Link>
                <Link href="#services" className="text-white/90 hover:text-white transition-colors font-medium">
                  Services
                </Link>
                <Link href="#locations" className="text-white/90 hover:text-white transition-colors font-medium">
                  Locations
                </Link>
                <Link href="#next-steps" className="text-white/90 hover:text-white transition-colors font-medium">
                  Next Steps
                </Link>
              </div>
            )}
            
            <Button 
              onClick={onPlanVisitClick}
              className="bg-white text-black hover:bg-white/90 px-6 py-2 rounded-full font-semibold transition-all duration-200 hover:scale-105"
            >
              Plan Your Visit
            </Button>
          </div>
        </nav>

        <div className="relative z-10 text-center text-white px-6 max-w-6xl mx-auto">
          <div className="mb-8">
            <span className="inline-block bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-white/30">
              You&apos;re Welcome Here
            </span>
          </div>
          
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

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-2xl mx-auto border border-white/20">
            <div className="flex items-center justify-center gap-2 text-white/80 mb-4">
              <Clock className="h-5 w-5" />
              <span className="font-semibold">Service Times This Weekend</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              {serviceTimes.slice(0, 2).map((campus, index) => (
                <div key={index} className="text-center">
                  <div className="font-bold text-white">{campus.campus}</div>
                  <div className="text-white/70">{campus.times.join(' & ')}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={scrollToNext}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 text-white/80 hover:text-white transition-all duration-300 animate-bounce"
          aria-label="Scroll to learn more"
        >
          <ChevronDown className="h-8 w-8" />
        </button>

        {hasMounted && !isDesktop && (
          <button 
            onClick={handleMuteToggle}
            className="absolute bottom-8 right-8 z-20 bg-black/40 text-white rounded-full p-3 hover:bg-black/60 transition-all duration-200 backdrop-blur-sm border border-white/20 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-transparent"
            aria-label={isMuted ? 'Unmute background video' : 'Mute background video'}
            aria-pressed={!isMuted}
          >
            {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
          </button>
        )}
      </section>

      <section className="min-h-80 bg-gradient-to-br from-slate-900 to-blue-900 text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="text-center p-8 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
              <MapPin className="h-12 w-12 mx-auto mb-4 text-blue-400" />
              <h3 className="text-2xl font-bold mb-4">Multiple Locations</h3>
              <p className="text-white/70 mb-6">
                Find a campus near you. We have locations throughout the city and online.
              </p>
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black">
                Find Your Campus
              </Button>
            </div>

            <div className="text-center p-8 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
              <div className="h-12 w-12 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">K</span>
              </div>
              <h3 className="text-2xl font-bold mb-4">NewLife Kids</h3>
              <p className="text-white/70 mb-6">
                Safe, fun environments where your kids will learn about Jesus on their level.
              </p>
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black">
                Learn About Kids
              </Button>
            </div>

            <div className="text-center p-8 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
              <div className="h-12 w-12 mx-auto mb-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">✓</span>
              </div>
              <h3 className="text-2xl font-bold mb-4">Your Next Step</h3>
              <p className="text-white/70 mb-6">
                Whether you&apos;re new to faith or looking to grow, we have a next step for you.
              </p>
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black">
                Explore Next Steps
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
