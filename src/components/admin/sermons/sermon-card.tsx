'use client';

import { Card, CardContent } from '@/components/ui/card';
import { SermonActions } from './sermon-actions';
import { SermonPlayer } from '@/components/sermon-player';
import { cn } from '@/lib/utils';
import type { Sermon } from '@/contexts/admin-context';
import { Youtube } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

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
      <div className="relative aspect-video">
        <Image
            src={thumbnailUrl}
            alt={`Thumbnail for ${sermon.title}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute top-2 right-2 z-10">
          <SermonActions sermon={sermon} onEdit={onEdit} onDelete={onDelete} isEditable={isEditable} />
        </div>
         {sermon.isFromYoutube && (
            <Badge variant="secondary" className="absolute bottom-2 left-2 z-10 bg-black/50 text-white gap-1.5 pl-1.5">
                <Youtube className="h-3 w-3 text-red-500" />
                From YouTube
            </Badge>
        )}
      </div>
      <CardContent className="p-6 flex-grow flex flex-col">
        <p className="text-sm text-muted-foreground mb-1">{formattedDate}</p>
        <h3 className="text-xl font-bold mb-1 text-card-foreground flex-grow">{sermon.title}</h3>
        <p className="text-muted-foreground">{sermon.speaker}</p>
      </CardContent>
    </Card>
  );
}
