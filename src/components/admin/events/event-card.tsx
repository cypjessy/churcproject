
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { EventActions } from './event-actions';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Event } from '@/contexts/admin-context';

interface EventCardProps {
  event: Event & { isUpcoming: boolean; jsDate: Date };
  onEdit: (event: Event) => void;
  onDelete: (eventId: string) => void;
}

export function EventCard({ event, onEdit, onDelete }: EventCardProps) {
  
  const formattedDate = event.jsDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Card className={cn(
        "rounded-2xl shadow-lg overflow-hidden bg-card border-border transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 flex flex-col",
        event.isUpcoming ? "border-primary/30" : "opacity-70"
    )}>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <CardTitle className="text-lg font-bold flex-grow pr-2">{event.title}</CardTitle>
        <EventActions event={event} onEdit={onEdit} onDelete={onDelete} />
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground flex-grow">
        <div className="flex items-center gap-3">
          <Calendar className="h-4 w-4 text-primary" />
          <span>{formattedDate}</span>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="h-4 w-4 text-primary" />
          <span>{event.time}</span>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="h-4 w-4 text-primary" />
          <span>{event.location}</span>
        </div>
      </CardContent>
      <CardFooter>
        {event.isUpcoming && (
            <Badge variant="secondary" className="bg-primary/10 text-primary">
                Upcoming
            </Badge>
        )}
         {!event.isUpcoming && (
            <Badge variant="outline">
                Past Event
            </Badge>
        )}
      </CardFooter>
    </Card>
  );
}
