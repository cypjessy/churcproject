
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SermonPlayer } from '@/components/sermon-player';
import { LATEST_SERMONS } from '@/lib/placeholder-data';
import { Card } from '@/components/ui/card';

export function SermonsSection() {
    return (
        <section 
            id="sermons" 
            className="py-20 md:py-28 bg-inherit text-white"
        >
            <div className="container mx-auto px-6 relative z-10">
            <div
                className="text-center mb-12"
            >
                <h2 className="text-4xl font-extrabold text-white">Recent Messages</h2>
                <p className="text-lg text-gray-300 max-w-3xl mx-auto">
                Catch up on our latest sermons. Be encouraged and challenged by God&apos;s word anytime, anywhere.
                </p>
            </div>
            <div
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
                {LATEST_SERMONS.map((sermon) => (
                <Card key={sermon.id} className="rounded-2xl shadow-lg overflow-hidden bg-slate-900/50 border-white/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
                    <SermonPlayer videoUrl={sermon.videoUrl} title={sermon.title} />
                    <div className="p-6">
                    <h3 className="text-xl font-bold mb-1 text-white">{sermon.title}</h3>
                    <p className="text-gray-400">{sermon.speaker} | {sermon.date}</p>
                    </div>
                </Card>
                ))}
            </div>
            <div
                className="text-center mt-12"
            >
                <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                    <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">View All Sermons</Link>
                </Button>
            </div>
            </div>
      </section>
    );
}
