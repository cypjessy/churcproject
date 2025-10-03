
'use client';

import { useMediaQuery } from '@/hooks/use-media-query';
import { useEffect, useState } from 'react';

const DESKTOP_VIDEO_ID = 'UtRYLzOKsbo';
const MOBILE_VIDEO_ID = 'UtRYLzOKsbo';

const videoParams =
  '?autoplay=1&mute=1&playsinline=1&loop=1&controls=0&showinfo=0&autohide=1&modestbranding=1';

export function HeroVideo() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  useEffect(() => {
    const videoId = isMobile ? MOBILE_VIDEO_ID : DESKTOP_VIDEO_ID;
    const playlist = `&playlist=${videoId}`;
    setVideoSrc(`https://www.youtube.com/embed/${videoId}${videoParams}${playlist}`);
  }, [isMobile]);

  if (!videoSrc) {
    // Render a placeholder or nothing on the server and during initial client render
    return <div className="absolute top-0 left-0 w-full h-full bg-black"></div>;
  }

  return (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
      <iframe
        className="absolute top-1/2 left-1/2 w-[200vw] h-[200vh] -translate-x-1/2 -translate-y-1/2"
        src={videoSrc}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      ></iframe>
    </div>
  );
}
