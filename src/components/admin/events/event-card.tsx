'use client';

import type { DocumentData, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { EventActions } from './event-actions';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EventCardProps {
  event: DocumentData & { isUpcoming: boolean };
}

export function EventCard({ event }: EventCardProps) {
  // Handle both Timestamp and string/Date objects
  const eventDate = event.date?.toDate ? event.date.toDate() : new Date(event.date);
  
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Card className={cn(
        "rounded-2xl shadow-lg overflow-hidden bg-white dark:bg-slate-900 border transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl flex flex-col",
        event.isUpcoming ? "border-blue-200 dark:border-blue-800" : "border-slate-200 dark:border-slate-800 opacity-70"
    )}>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <CardTitle className="text-lg font-bold flex-grow pr-2">{event.title}</CardTitle>
        <EventActions eventId={event.id} />
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-400 flex-grow">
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
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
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
