
'use client';
import { useState } from 'react';
import Image from 'next/image';
import { FaPlay } from 'react-icons/fa6';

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
  const [isPlaying, setIsPlaying] = useState(false);
  const videoId = getYouTubeVideoId(videoUrl);

  if (!videoId) {
    return <div className="aspect-w-16 aspect-h-9 bg-black text-white flex items-center justify-center">Invalid YouTube URL</div>;
  }

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;

  return (
    <div className="aspect-w-16 aspect-h-9 relative bg-black rounded-t-xl overflow-hidden">
      {isPlaying ? (
        <iframe
          src={embedUrl}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        ></iframe>
      ) : (
        <>
          <Image
            src={thumbnailUrl}
            alt={`Thumbnail for ${title}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="lazy"
          />
          <div 
            className="absolute inset-0 flex items-center justify-center cursor-pointer group"
            onClick={() => setIsPlaying(true)}
          >
             <div className="bg-black/50 rounded-full p-4 group-hover:bg-primary transition-colors">
                <FaPlay className="h-8 w-8 text-white" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
