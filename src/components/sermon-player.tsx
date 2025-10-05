
'use client';
import { useState } from 'react';
import Image from 'next/image';

interface SermonPlayerProps {
  videoUrl: string;
  title: string;
}

function getYouTubeVideoId(url: string) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export function SermonPlayer({ videoUrl, title }: SermonPlayerProps) {
  const [isHovering, setIsHovering] = useState(false);
  const videoId = getYouTubeVideoId(videoUrl);

  if (!videoId) {
    return <div>Invalid YouTube URL</div>;
  }

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&modestbranding=1`;

  return (
    <div
      className="aspect-w-16 aspect-h-9 relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {isHovering ? (
        <iframe
          src={embedUrl}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        ></iframe>
      ) : (
        <Image
          src={thumbnailUrl}
          alt={title}
          fill
          className="object-cover"
        />
      )}
    </div>
  );
}
