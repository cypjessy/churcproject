
'use client';

import Link from 'next/link';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FiClock } from 'react-icons/fi';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { useMemo } from 'react';

interface Event {
    id: string;
    title: string;
    date: string;
    time: string;
    location: string;
}

export function EventsSection() {
    const firestore = useFirestore();

    const eventsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        // Firestore queries on date strings need the same format as stored.
        // Assuming date is stored as `YYYY-MM-DD` or similar sortable format.
        // For this implementation, we will filter on the client.
        return query(collection(firestore, 'events'), orderBy('date', 'asc'));
    }, [firestore]);

    const { data: allEvents, isLoading: isLoadingEvents, error: eventsError } = useCollection<Event>(eventsQuery);

    const upcomingEvents = useMemo(() => {
        if (!allEvents) return [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return allEvents.filter(event => {
            try {
                const eventDate = new Date(event.date);
                return eventDate >= today;
            } catch (e) {
                return false;
            }
        });
    }, [allEvents]);

    const getMonthAbbreviation = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleString('default', { month: 'short' }).toUpperCase();
        } catch (e) {
            return 'N/A';
        }
    };
    
    const getDay = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.getDate();
        } catch (e) {
            return 'N/A';
        }
    }

    return (
        <section 
            id="events" 
            className="py-20 md:py-28 bg-inherit text-white"
        >
            <div className="container mx-auto px-6 relative z-10">
            <div
                className="text-center mb-12"
            >
                <h2 className="text-4xl font-extrabold text-white">Upcoming Events</h2>
                <p className="text-lg text-gray-300 max-w-3xl mx-auto">
                There&apos;s always something happening at Mountain of Deliverance. Check out our upcoming events and get involved.
                </p>
            </div>
            <div
                className="max-w-4xl mx-auto"
            >
                {isLoadingEvents && (
                <div className="space-y-6">
                    <Skeleton className="h-32 w-full bg-slate-800" />
                    <Skeleton className="h-32 w-full bg-slate-800" />
                </div>
                )}
                {eventsError && (
                <Alert variant="destructive">
                    <AlertDescription>{eventsError.message}</AlertDescription>
                </Alert>
                )}
                {!isLoadingEvents && upcomingEvents.map((event) => (
                <div key={event.id}>
                    <Card className="mb-6 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 bg-slate-900/50 border-white/10 shadow-lg rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
                    <CardContent className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 p-6 w-full">
                        <div className="text-center w-24">
                        <p className="text-primary text-2xl font-bold">{getMonthAbbreviation(event.date)}</p>
                        <p className="text-white text-5xl font-extrabold">{getDay(event.date)}</p>
                        </div>
                        <div className="text-center sm:text-left flex-grow">
                        <h3 className="text-2xl font-bold text-white">{event.title}</h3>
                        <p className="text-gray-300 flex items-center justify-center sm:justify-start">
                            <FiClock className="mr-2" />
                            {event.time}
                        </p>
                        <p className="text-gray-300 flex items-center justify-center sm:justify-start">
                            <FaMapMarkerAlt className="mr-2" />
                            {event.location}
                        </p>
                        </div>
                        <div>
                        <Button asChild className="rounded-full font-semibold bg-primary text-primary-foreground hover:bg-primary/90">
                            <Link href="#">Details</Link>
                        </Button>
                        </div>
                    </CardContent>
                    </Card>
                </div>
                ))}
                {!isLoadingEvents && upcomingEvents.length === 0 && (
                    <div className="text-center py-10 border-2 border-dashed border-gray-600 rounded-lg">
                        <p className="text-gray-400">No upcoming events at this time. Please check back soon!</p>
                    </div>
                )}
            </div>
            </div>
        </section>
    );
}
