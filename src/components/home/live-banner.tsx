
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Wifi, Youtube } from 'lucide-react';
import { getYoutubeStats } from '@/ai/flows/youtube-stats-flow';
import type { YoutubeStatsOutput } from '@/ai/flows/youtube-stats-flow';

export function LiveBanner() {
  const [liveInfo, setLiveInfo] = useState<YoutubeStatsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLiveStatus = async () => {
      try {
        const stats = await getYoutubeStats();
        // We only care about the live status for this component
        if (stats && stats.liveViewers && stats.liveViewers > 0) {
            setLiveInfo(stats);
        } else {
            setLiveInfo(null);
        }
      } catch (error) {
        console.error("Failed to fetch YouTube live status:", error);
        setLiveInfo(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLiveStatus();
    // Check every minute
    const interval = setInterval(fetchLiveStatus, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {liveInfo && liveInfo.liveViewers && liveInfo.liveViewers > 0 && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="bg-gradient-to-r from-red-600 via-red-500 to-rose-500 text-white shadow-lg z-50 sticky top-0"
        >
          <div className="container mx-auto px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-5 w-5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-5 w-5 bg-white"></span>
              </div>
              <div className="text-center sm:text-left">
                <p className="font-bold text-lg leading-tight">We Are Live!</p>
                <p className="text-sm opacity-90 hidden sm:block">{liveInfo.liveViewers.toLocaleString()} people are watching now</p>
              </div>
            </div>
            <Button asChild variant="outline" className="bg-white/10 border-white/50 text-white hover:bg-white hover:text-red-600 font-bold transition-all duration-300 transform hover:scale-105">
              <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">
                <Youtube className="mr-2 h-5 w-5" />
                Watch Now
              </Link>
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
