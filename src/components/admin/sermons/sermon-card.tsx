
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { SermonActions } from './sermon-actions';
import { SermonPlayer } from '@/components/sermon-player';
import { cn } from '@/lib/utils';
import type { Sermon } from '@/contexts/admin-context';

interface SermonCardProps {
  sermon: Sermon;
  onEdit: (sermon: Sermon) => void;
  onDelete: (sermonId: string) => void;
}

export function SermonCard({ sermon, onEdit, onDelete }: SermonCardProps) {
  const sermonDate = sermon.date?.toDate 
    ? sermon.date.toDate() 
    : new Date(sermon.date);

  const formattedDate = sermonDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card className={cn(
      "rounded-2xl shadow-lg overflow-hidden bg-card border-border transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 flex flex-col"
    )}>
      <div className="relative">
        <SermonPlayer videoUrl={sermon.videoUrl} title={sermon.title} />
        <div className="absolute top-2 right-2 z-10">
          <SermonActions sermon={sermon} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
      <CardContent className="p-6 flex-grow flex flex-col">
        <p className="text-sm text-muted-foreground mb-1">{formattedDate}</p>
        <h3 className="text-xl font-bold mb-1 text-card-foreground flex-grow">{sermon.title}</h3>
        <p className="text-muted-foreground">{sermon.speaker}</p>
      </CardContent>
    </Card>
  );
}
