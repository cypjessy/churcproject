
'use client';

import { useMediaQuery } from '@/hooks/use-media-query';
import { useEffect, useState } from 'react';
import { ScrollAnimation } from './scroll-animation';
import { SermonCard } from './sermon-card';
import { Button } from './ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { Sermon } from '@/lib/types';
import { Skeleton } from './ui/skeleton';


const DESKTOP_IMAGE_URL = 'https://i.postimg.cc/wTHBDJp3/Screenshot-598.png';
const MOBILE_IMAGE_URL = 'https://i.postimg.cc/HW7gjL8X/Screenshot-600.png';

function LatestSermonsList() {
  const firestore = useFirestore();
  const sermonsCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'sermons'), orderBy('date', 'desc'), limit(3));
  }, [firestore]);

  const { data: sermons, isLoading } = useCollection<Sermon>(sermonsCollection);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex flex-col space-y-3">
            <Skeleton className="h-[250px] w-full rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!sermons || sermons.length === 0) {
    return <p className="text-center text-muted-foreground bg-background/70 backdrop-blur-sm p-4 rounded-md">No recent sermons available.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {sermons.map((sermon) => (
        <ScrollAnimation key={sermon.id}>
          <SermonCard sermon={sermon} />
        </ScrollAnimation>
      ))}
    </div>
  );
}

export function LatestSermons() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);

  useEffect(() => {
    setBackgroundImage(`url('${isMobile ? MOBILE_IMAGE_URL : DESKTOP_IMAGE_URL}')`);
  }, [isMobile]);

  if (!backgroundImage) {
    return (
        <section id="sermons" className="relative py-16 md:py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex flex-col space-y-3">
                        <Skeleton className="h-[250px] w-full rounded-lg" />
                        <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                        </div>
                    </div>
                    ))}
                </div>
            </div>
        </section>
    );
  }

  return (
    <section
      id="sermons"
      className="relative py-16 md:py-24 bg-background bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage }}
    >
      <div className="absolute inset-0 bg-background/50"></div>
      <div className="relative max-w-7xl mx-auto px-4">
        <ScrollAnimation>
          <div className="text-center mb-12 p-8 rounded-lg bg-background/70 backdrop-blur-sm">
            <h2 className="font-headline text-4xl md:text-5xl font-bold">Latest Sermons</h2>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              Catch up on our recent messages of hope and inspiration.
            </p>
          </div>
        </ScrollAnimation>
        
        <LatestSermonsList />

        <ScrollAnimation>
          <div className="text-center mt-12">
            <Button asChild variant="link" className="bg-background/70 backdrop-blur-sm px-4 py-2 rounded-md">
              <Link href="/sermons">
                View All Sermons <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </ScrollAnimation>
      </div>
    </section>
  );
}
