
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { VolumeX, Volume2 } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { fadeIn, staggerContainer } from '@/lib/animations';

export function HeroSection() {
    const [isMuted, setIsMuted] = useState(true);
    const isDesktop = useMediaQuery('(min-width: 768px)');

    const videoUrl = useMemo(() => {
        const desktopVideo = `https://www.youtube.com/embed/ays-HlUxAs8?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=ays-HlUxAs8&controls=0&showinfo=0&modestbranding=1`;
        const mobileVideo = `https://www.youtube.com/embed/ZrQ-Blqloac?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=ZrQ-Blqloac&controls=0&showinfo=0&modestbranding=1`;
        return isDesktop ? desktopVideo : mobileVideo;
    }, [isMuted, isDesktop]);

    return (
        <section id="home" className="hero">
            <div className="video-background">
            <iframe
                key={videoUrl}
                className={isDesktop ? "hidden md:block" : "block md:hidden"}
                src={videoUrl}
                frameBorder="0"
                allow="autoplay; fullscreen; encrypted-media"
                title={`Church Welcome Video ${isDesktop ? 'Desktop' : 'Mobile'}`}
                loading="eager"
            ></iframe>
            </div>
            <div className="content relative z-10 flex flex-col items-center justify-center text-center px-4 text-white h-full">
            <div className="absolute inset-0 bg-black/60" />
            <motion.div
                className="relative z-10"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.h1
                className="text-5xl md:text-7xl font-extrabold leading-tight mb-4 tracking-wide"
                style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.7)' }}
                variants={fadeIn}
                >
                Welcome Home
                </motion.h1>
                <motion.p
                className="text-xl md:text-2xl mb-8 font-light max-w-3xl mx-auto"
                style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.7)' }}
                variants={fadeIn}
                >
                Experience God&apos;s love, find your purpose, and connect with a vibrant community of believers.
                </motion.p>
                <motion.div variants={fadeIn} className="space-y-4 sm:space-y-0 sm:space-x-6">
                <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105">
                    <Link href="#services">Plan Your Visit</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="px-10 py-4 h-auto text-lg rounded-full border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground transition-transform hover:scale-105">
                    <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">Watch Online</Link>
                </Button>
                </motion.div>
            </motion.div>
            </div>
            <button 
                onClick={() => setIsMuted(!isMuted)} 
                className="absolute bottom-6 right-6 z-20 bg-black/30 text-white rounded-full p-2 hover:bg-black/50 transition-colors"
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            >
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
      </section>
    );
}
