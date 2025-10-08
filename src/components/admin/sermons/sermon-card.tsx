'use client';

import type { DocumentData } from 'firebase/firestore';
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
      "rounded-2xl shadow-lg overflow-hidden bg-white/10 backdrop-blur-lg border border-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl flex flex-col"
    )}>
      <div className="relative">
        <SermonPlayer videoUrl={sermon.videoUrl} title={sermon.title} />
        <div className="absolute top-2 right-2 z-10">
          <SermonActions sermon={sermon} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
      <CardContent className="p-6 flex-grow flex flex-col">
        <p className="text-sm text-gray-400 mb-1">{formattedDate}</p>
        <h3 className="text-xl font-bold mb-1 text-white flex-grow">{sermon.title}</h3>
        <p className="text-gray-300">{sermon.speaker}</p>
      </CardContent>
    </Card>
  );
}
