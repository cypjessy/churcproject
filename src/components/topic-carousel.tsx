
"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { TOPICS } from "@/lib/placeholder-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

export function TopicCarousel() {
  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  return (
    <section className="py-16 md:py-24 bg-secondary">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-headline text-4xl md:text-5xl font-bold text-center mb-12">
          Content By Topic
        </h2>
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          plugins={[plugin.current]}
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
          className="relative"
        >
          <CarouselContent className="-ml-4">
            {TOPICS.map((topic) => {
              const image = PlaceHolderImages.find(img => img.id === topic.imageId);
              return (
                <CarouselItem key={topic.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                  <div className="p-1">
                    <Card className="overflow-hidden group">
                      <CardContent className="relative aspect-video p-0">
                        {image && (
                          <Image
                            src={image.imageUrl}
                            alt={topic.title}
                            fill
                            className="object-cover w-full h-full transition-transform duration-300 ease-in-out group-hover:scale-105"
                            data-ai-hint={image.imageHint}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                        <div className="absolute bottom-0 left-0 p-6 w-full flex flex-col items-center text-center">
                          <h3 className="font-headline text-2xl text-white">{topic.title}</h3>
                          <Button asChild variant="outline" className="mt-2 bg-transparent text-white border-white hover:bg-white hover:text-black">
                            <Link href={topic.href}>Browse Topic</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious className="absolute left-[-1.5rem] top-1/2 -translate-y-1/2 hidden md:inline-flex" />
          <CarouselNext className="absolute right-[-1.5rem] top-1/2 -translate-y-1/2 hidden md:inline-flex" />
        </Carousel>
      </div>
    </section>
  );
}
