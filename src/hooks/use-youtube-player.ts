'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
  }
}

let isApiLoaded = false;
const waitingCbs: (()=>void)[] = [];

export function useYouTubePlayer(videoId: string, playerVars: any) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<{player: any} | null>(null);

  useEffect(() => {
    const loadPlayer = () => {
      if (!window.YT || !window.YT.Player) {
        console.error("YouTube Player API not loaded");
        return;
      }
      if (containerRef.current && !playerRef.current) {
        const player = new window.YT.Player(containerRef.current, {
          videoId,
          playerVars: {
            ...playerVars,
            playlist: videoId, // Required for loop to work
          },
          events: {
            onReady: (event: any) => {
              event.target.playVideo();
            },
            onStateChange: (event: any) => {
                // Loop the video
              if (event.data === window.YT.PlayerState.ENDED) {
                player.seekTo(0);
                player.playVideo();
              }
            }
          },
        });
        playerRef.current = {player};
      }
    };
    
    if (isApiLoaded) {
      loadPlayer();
    } else {
      waitingCbs.push(loadPlayer);

      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

        window.onYouTubeIframeAPIReady = () => {
          isApiLoaded = true;
          waitingCbs.forEach(cb => cb());
        };
      }
    }

    return () => {
        const player = playerRef.current?.player;
        if (player && typeof player.destroy === 'function') {
            player.destroy();
        }
        playerRef.current = null;
    };
  }, [videoId, playerVars]);

  return containerRef;
}
