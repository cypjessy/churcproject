
'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FiClock } from 'react-icons/fi';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { fadeIn, bounce, staggerContainer } from '@/lib/animations';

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
        return query(collection(firestore, 'events'), orderBy('date', 'asc'));
    }, [firestore]);
    const { data: events, isLoading: isLoadingEvents, error: eventsError } = useCollection<Event>(eventsQuery);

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
        <motion.section 
            id="events" 
            className="py-20 md:py-28 bg-white text-gray-800"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
        >
            <div className="container mx-auto px-6 relative z-10">
            <motion.div
                className="text-center mb-12"
                variants={fadeIn}
            >
                <h2 className="text-4xl font-extrabold text-gray-900">Upcoming Events</h2>
                <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                There&apos;s always something happening at Mountain of Deliverance. Check out our upcoming events and get involved.
                </p>
            </motion.div>
            <motion.div
                className="max-w-4xl mx-auto"
                variants={staggerContainer}
            >
                {isLoadingEvents && (
                <div className="space-y-6">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
                )}
                {eventsError && (
                <Alert variant="destructive">
                    <AlertDescription>{eventsError.message}</AlertDescription>
                </Alert>
                )}
                {events && events.map((event) => (
                <motion.div variants={bounce} key={event.id}>
                    <Card className="mb-6 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 bg-gray-50 border-gray-200">
                    <CardContent className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 p-6 w-full">
                        <div className="text-center w-24">
                        <p className="text-primary text-2xl font-bold">{getMonthAbbreviation(event.date)}</p>
                        <p className="text-gray-900 text-5xl font-extrabold">{getDay(event.date)}</p>
                        </div>
                        <div className="text-center sm:text-left flex-grow">
                        <h3 className="text-2xl font-bold text-gray-900">{event.title}</h3>
                        <p className="text-gray-600 flex items-center justify-center sm:justify-start">
                            <FiClock className="mr-2" />
                            {event.time}
                        </p>
                        <p className="text-gray-600 flex items-center justify-center sm:justify-start">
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
                </motion.div>
                ))}
                {events && events.length === 0 && !isLoadingEvents && (
                    <div className="text-center py-10 border-2 border-dashed rounded-lg">
                        <p className="text-gray-500">No upcoming events at this time. Please check back soon!</p>
                    </div>
                )}
            </motion.div>
            </div>
        </motion.section>
    );
}
