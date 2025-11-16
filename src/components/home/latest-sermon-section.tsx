
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SermonPlayer } from '@/components/sermon-player';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { DocumentData } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, Timestamp } from 'firebase/firestore';

interface Sermon {
    id: string;
    title: string;
    speaker: string;
    date: Timestamp;
    videoUrl: string;
}

export function LatestSermonSection() {
    const firestore = useFirestore();
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);
    
    const sermonsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'sermons'),
            orderBy('date', 'desc'),
            limit(3)
        );
    }, [firestore]);

    const { data: latestSermons, isLoading, error } = useCollection<Sermon>(sermonsQuery);

    const getFormattedDate = (timestamp: Timestamp) => {
        if (!timestamp) return 'Date not available';
        const d = timestamp.toDate();
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const renderContent = () => {
        // On the server, and on the initial client render, `hasMounted` is false.
        // `isLoading` is also false initially on the server.
        // This makes sure the server and initial client render match.
        if (!hasMounted || (isLoading && !latestSermons)) {
            return (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                     {[...Array(3)].map((_, i) => (
                        <Card key={i} className="rounded-2xl shadow-lg overflow-hidden bg-slate-900/50 border-white/10">
                            <Skeleton className="aspect-video w-full" />
                            <div className="p-6">
                                <Skeleton className="h-6 w-3/4 mb-2" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        </Card>
                    ))}
                </div>
            );
        }
        
        if (error) {
             return (
                <Alert variant="destructive">
                    <AlertDescription>{error.message}</AlertDescription>
                </Alert>
             );
        }

        if (latestSermons && latestSermons.length > 0) {
            return (
                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {latestSermons.map((sermon) => (
                        <Card key={sermon.id} className="rounded-2xl shadow-lg overflow-hidden bg-slate-900/50 border-white/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
                            <SermonPlayer videoUrl={sermon.videoUrl} title={sermon.title} />
                            <CardContent className="p-6">
                                <h3 className="text-xl font-bold mb-1 text-white">{sermon.title}</h3>
                                <p className="text-gray-400">{sermon.speaker} | {getFormattedDate(sermon.date)}</p>
                            </CardContent>
                        </Card>
                    ))}
                 </div>
            );
        }

        return (
            <div className="text-center py-10 border-2 border-dashed border-gray-600 rounded-lg">
                <p className="text-gray-400">No recent sermons found in the archive.</p>
            </div>
        );
    };

    return (
        <section 
            id="sermons" 
            className="py-20 md:py-28 bg-inherit text-white"
        >
            <div className="container mx-auto px-6 relative z-10">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-extrabold text-white">Latest Messages</h2>
                    <p className="text-lg text-gray-300 max-w-3xl mx-auto">
                    Catch up on our most recent sermons. Be encouraged and challenged by God's word anytime, anywhere.
                    </p>
                </div>
                {renderContent()}
                <div className="text-center mt-12">
                    <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 hover:scale-105">
                        <Link href="/admin/sermons">View Full Archive</Link>
                    </Button>
                </div>
            </div>
      </section>
    );
}
