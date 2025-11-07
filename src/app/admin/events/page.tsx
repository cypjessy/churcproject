
'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { PlusCircle, CalendarOff } from 'lucide-react';
import { EventCard } from '@/components/admin/events/event-card';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc, getDocs, collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { Event } from '@/contexts/admin-context';

export default function EventsPage() {
  const { 
    setCreateEventSheetOpen,
    setSelectedEvent,
    setEditEventSheetOpen,
  } = useAdmin();

  const firestore = useFirestore();
  const { toast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    if (!firestore) return;
    setIsLoading(true);
    try {
      const eventsQuery = query(collection(firestore, 'events'), orderBy('date', 'desc'));
      const querySnapshot = await getDocs(eventsQuery);
      const eventsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Event[];
      setEvents(eventsData);
    } catch (e: any) {
      toast({ title: "Error fetching events", description: e.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [firestore, toast]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setEditEventSheetOpen(true);
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'events', eventId));
      toast({ title: "Event Deleted", description: "The event has been successfully removed." });
      fetchEvents(); // Refetch data after deletion
    } catch (e: any) {
      toast({ title: "Error deleting event", description: e.message, variant: "destructive" });
    }
  };

  const sortedEvents = useMemo(() => {
    if (!events) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return [...events]
      .map(event => {
        const eventDate = event.date?.toDate ? event.date.toDate() : new Date(event.date);
        return {
          ...event,
          jsDate: eventDate,
          isUpcoming: eventDate >= today,
        }
      })
      .sort((a, b) => {
        const dateA = a.jsDate.getTime();
        const dateB = b.jsDate.getTime();
        
        if (a.isUpcoming && !b.isUpcoming) return -1;
        if (!a.isUpcoming && b.isUpcoming) return 1;

        // Both are upcoming, sort ascending (soonest first)
        if (a.isUpcoming && b.isUpcoming) {
          return dateA - dateB;
        }

        // Both are past, sort descending (most recent first)
        return dateB - dateA;
      });
  }, [events]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-800 to-cyan-600 dark:from-cyan-400 dark:to-cyan-300 bg-clip-text text-transparent">
            Church Events
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            View, create, and manage all church events.
          </p>
        </div>
        <Button onClick={() => setCreateEventSheetOpen(true)} className="transition-transform hover:scale-105 bg-gradient-to-r from-primary to-primary/80 shadow-lg hover:shadow-primary/40">
          <PlusCircle className="mr-2 h-4 w-4" />
          Create New Event
        </Button>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
             <div key={i} className="rounded-2xl shadow-lg bg-slate-900/50 border-white/10 p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/2" />
             </div>
          ))}
        </div>
      ) : sortedEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedEvents.map((event) => (
            <EventCard 
                key={event.id} 
                event={event}
                onEdit={handleEditEvent}
                onDelete={handleDeleteEvent}
            />
          ))}
        </div>
      ) : (
         <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
            <CalendarOff className="h-16 w-16 text-slate-400 dark:text-slate-500 mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">No Events Found</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-2 mb-6">
                There are no scheduled events yet. Create one to get started.
            </p>
            <Button onClick={() => setCreateEventSheetOpen(true)} className="bg-gradient-to-r from-primary to-primary/80 shadow-lg hover:shadow-primary/40">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create First Event
            </Button>
          </div>
      )}
    </div>
  );
}
