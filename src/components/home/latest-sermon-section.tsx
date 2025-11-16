
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SermonPlayer } from '@/components/sermon-player';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { DocumentData } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { getYoutubeStats } from '@/ai/flows/youtube-stats-flow';

interface Sermon {
    id: string;
    title: string;
    speaker: string;
    date: any; // Can be a string or a Timestamp
    url: string;
}

export function LatestSermonSection() {
    const [latestSermons, setLatestSermons] = useState<Sermon[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSermons = async () => {
            try {
                const stats = await getYoutubeStats();
                if (stats.latestVideos) {
                    setLatestSermons(stats.latestVideos as Sermon[]);
                }
            } catch (e: any) {
                setError(e.message || "Failed to fetch latest sermons.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchSermons();
    }, []);

    const getFormattedDate = (date: any) => {
        if (!date) return 'Date not available';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const renderContent = () => {
        if (isLoading) {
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
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            );
        }

        if (latestSermons && latestSermons.length > 0) {
            return (
                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {latestSermons.map((sermon) => (
                        <Card key={sermon.id} className="rounded-2xl shadow-lg overflow-hidden bg-slate-900/50 border-white/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
                            <SermonPlayer videoUrl={sermon.url} title={sermon.title} />
                            <div className="p-6">
                            <h3 className="text-xl font-bold mb-1 text-white">{sermon.title}</h3>
                            <p className="text-gray-400">{sermon.speaker} | {getFormattedDate(sermon.date)}</p>
                            </div>
                        </Card>
                    ))}
                 </div>
            );
        }

        return (
            <div className="text-center py-10 border-2 border-dashed border-gray-600 rounded-lg">
                <p className="text-gray-400">No recent sermons found on our YouTube channel.</p>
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
                        <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">View All Sermons on YouTube</Link>
                    </Button>
                </div>
            </div>
      </section>
    );
}
