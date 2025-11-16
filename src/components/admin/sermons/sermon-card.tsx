'use client';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { SermonActions } from './sermon-actions';
import { cn } from '@/lib/utils';
import type { Sermon } from '@/contexts/admin-context';
import { Youtube } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import Link from 'next/link';

interface SermonCardProps {
  sermon: Sermon & { isFromYoutube?: boolean };
  onEdit: (sermon: Sermon) => void;
  onDelete: (sermonId: string) => void;
  isEditable: boolean;
}

function getYouTubeVideoId(url: string) {
  if (!url) return null;
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/live\/)([^"&?\/\s]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

export function SermonCard({ sermon, onEdit, onDelete, isEditable }: SermonCardProps) {
  const sermonDate = sermon.date?.toDate 
    ? sermon.date.toDate() 
    : new Date(sermon.date);

  const formattedDate = sermonDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const videoId = getYouTubeVideoId(sermon.videoUrl || (sermon as any).url);
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : 'https://placehold.co/1280x720/020817/FFFFFF/png?text=No+Preview';


  return (
    <Card className={cn(
      "rounded-2xl shadow-lg overflow-hidden bg-card border-border transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 flex flex-col"
    )}>
      <Link href={sermon.videoUrl || (sermon as any).url} target="_blank" rel="noopener noreferrer" className="block">
        <CardHeader className="p-0 relative aspect-video">
          <Image
            src={thumbnailUrl}
            alt={`Thumbnail for ${sermon.title}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
           <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        </CardHeader>
      </Link>
      <CardContent className="p-6 flex-grow flex flex-col relative">
         {isEditable && (
            <div className="absolute top-4 right-4 z-10">
                <SermonActions sermon={sermon} onEdit={onEdit} onDelete={onDelete} isEditable={isEditable} />
            </div>
        )}
        <p className="text-sm text-muted-foreground mb-1">{formattedDate}</p>
        <h3 className="text-xl font-bold mb-1 text-card-foreground flex-grow">{sermon.title}</h3>
        <p className="text-muted-foreground">{sermon.speaker}</p>
      </CardContent>
    </Card>
  );
}
