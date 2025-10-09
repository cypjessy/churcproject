
'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay"
import { Button } from '@/components/ui/button';
import { TOPICS } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';
import { Loader } from '@/components/ui/loader';
import ChurchLoader from '@/components/ChurchLoader';

export function TopicCarousel() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [loadingTopic, setLoadingTopic] = React.useState<string | null>(null);
  const autoplayPlugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: true })
  );

  const handleTopicClick = (topicId: string) => {
    setLoadingTopic(topicId);
    autoplayPlugin.current.stop();
  };

  React.useEffect(() => {
    if (!api) {
      return
    }
 
    api.on("select", () => {
        // Do something on select.
    })
  }, [api])

  return (
    <>
      {loadingTopic && <ChurchLoader message="Loading Topic..." />}
      <Carousel
        setApi={setApi}
        plugins={[autoplayPlugin.current]}
        opts={{
          align: 'start',
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {TOPICS.map((topic) => {
            const image = getImage(topic.imageId);
            const isLoading = loadingTopic === topic.id;

            return (
              <CarouselItem key={topic.id} className="md:basis-1/2 lg:basis-1/3">
                <div className="p-1">
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-0 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] text-white group overflow-hidden">
                      <div className="relative p-0">
                        <div className="aspect-[3/4] w-full">
                          <Image
                            src={image.imageUrl}
                            alt={image.description}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            data-ai-hint={image.imageHint}
                            placeholder="blur"
                            blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAYAAAC56t6BAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAJ0lEQVR4nGO4ePHi/3t7ewYggBj////P//Lly2BCyMTAwAAAAAD//wMAU5ACl2g5m5kAAAAASUVORK5CYII="
                          />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                          <h3 className="text-3xl font-bold mb-4">{topic.title}</h3>
                          <Link href={`/topic/${topic.slug}`} passHref>
                            <Button 
                              asChild
                              variant="secondary" 
                              className="bg-white/90 text-black hover:bg-white"
                              onClick={() => handleTopicClick(topic.id)}
                              disabled={isLoading}
                            >
                              <span>
                                {isLoading ? (
                                    <>
                                      <Loader className="mr-2" />
                                      Opening...
                                    </>
                                  ) : (
                                    'Browse Topic'
                                  )}
                              </span>
                            </Button>
                          </Link>
                        </div>
                      </div>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white bg-black/30 hover:bg-black/50 border-none" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white bg-black/30 hover:bg-black/50 border-none" />
      </Carousel>
    </>
  );
}

    