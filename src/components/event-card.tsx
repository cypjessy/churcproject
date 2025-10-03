
'use client';

import Image from 'next/image';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Event } from '@/lib/types';
import { useEffect, useState } from 'react';
import { useMediaQuery } from '@/hooks/use-media-query';

type EventCardProps = {
  event: Event;
};

const getYouTubeVideoId = (url: string): string | null => {
    if (!url) return null;
    let videoId = null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'youtu.be') {
            videoId = urlObj.pathname.slice(1);
        } else if (urlObj.hostname.includes('youtube.com')) {
            if (urlObj.pathname.startsWith('/shorts/')) {
                videoId = urlObj.pathname.split('/shorts/')[1];
            } else {
                 videoId = urlObj.searchParams.get('v');
            }
        }
    } catch (e) {
        console.error('Invalid URL for YouTube video', e);
        return null;
    }
    return videoId;
};


export function EventCard({ event }: EventCardProps) {
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    const videoUrl = isMobile 
      ? event.videoUrlMobile || event.videoUrlDesktop || event.videoUrl
      : event.videoUrlDesktop || event.videoUrlMobile || event.videoUrl;

    if (videoUrl) {
      const videoId = getYouTubeVideoId(videoUrl);
      if (videoId) {
        setEmbedUrl(`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1&loop=1&controls=0&showinfo=0&autohide=1&modestbranding=1&playlist=${videoId}`);
      }
    } else {
        setEmbedUrl(null);
    }
  }, [event, isMobile]);


  const placeholderImage = event.imageId ? PlaceHolderImages.find((img) => img.id === event.imageId) : null;
  
  const hasMedia = embedUrl || placeholderImage;

  return (
    <div className="group flex flex-col md:flex-row gap-6 items-center bg-card/60 dark:bg-card/30 backdrop-blur-lg border p-6 rounded-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:bg-card/80 hover:border-accent">
       {hasMedia && (
        <div className="w-full md:w-1/3 aspect-video relative shrink-0 overflow-hidden rounded-md">
          {embedUrl ? (
             <iframe
                src={embedUrl}
                title={event.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
            ></iframe>
          ) : placeholderImage && (
            <Image
                src={placeholderImage.imageUrl}
                alt={placeholderImage.description}
                fill
                className="object-cover rounded-md transition-transform duration-300 ease-in-out group-hover:scale-110"
                data-ai-hint={placeholderImage.imageHint}
            />
          )}
        </div>
       )}
      <div className="flex-grow">
        <h3 className="font-headline text-2xl mb-2 transition-colors duration-300 group-hover:text-primary">{event.title}</h3>
        <p className="text-muted-foreground mb-4 text-sm">{event.description}</p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4 text-accent" />
            <span>{event.date}</span>
          </div>
           <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4 text-accent" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4 text-accent" />
            <span>{event.location}</span>
          </div>
        </div>
        <Button variant="outline" className="mt-4 transition-all duration-300 group-hover:bg-accent group-hover:text-accent-foreground group-hover:border-accent">
            RSVP / Learn More
        </Button>
      </div>
    </div>
  );
}
