
'use client';

import { useMediaQuery } from '@/hooks/use-media-query';
import { useEffect, useState } from 'react';
import { ScrollAnimation } from './scroll-animation';
import { SermonCard } from './sermon-card';
import { Button } from './ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SERMONS } from '@/lib/placeholder-data';

const DESKTOP_IMAGE_URL = 'https://i.postimg.cc/wTHBDJp3/Screenshot-598.png';
const MOBILE_IMAGE_URL = 'https://i.postimg.cc/HW7gjL8X/Screenshot-600.png';

export function LatestSermons() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const latestSermons = SERMONS.slice(0, 3);

  useEffect(() => {
    setBackgroundImage(`url('${isMobile ? MOBILE_IMAGE_URL : DESKTOP_IMAGE_URL}')`);
  }, [isMobile]);

  if (!backgroundImage) {
    return null;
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {latestSermons.map((sermon) => (
            <ScrollAnimation key={sermon.id}>
              <SermonCard sermon={sermon} />
            </ScrollAnimation>
          ))}
        </div>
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
