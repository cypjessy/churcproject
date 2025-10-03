
"use client";

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import Autoplay from "embla-carousel-autoplay"
import { TESTIMONIALS } from "@/lib/placeholder-data"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Button } from "./ui/button";

export function Testimonials() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false })
  )

  React.useEffect(() => {
    if (!api) {
      return
    }

    setCurrent(api.selectedScrollSnap())

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  const scrollTo = (index: number) => {
    api?.scrollTo(index);
  }

  return (
    <section className="relative py-16 md:py-24 bg-cover bg-center bg-no-repeat" style={{backgroundImage: "url('https://i.postimg.cc/wBF5dHQC/Screenshot-599.png')"}}>
      <div className="absolute inset-0 bg-background/50"></div>
      <div className="relative max-w-7xl mx-auto px-4">
        <div className="p-8 rounded-lg bg-background/70 backdrop-blur-sm">
            <h2 className="font-headline text-4xl md:text-5xl font-bold text-center mb-12">
              Jesus Changes Everything
            </h2>
            <Carousel 
              setApi={setApi} 
              className="relative"
              plugins={[plugin.current]}
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
            >
              <CarouselContent>
                {TESTIMONIALS.map((testimonial) => {
                  const image = PlaceHolderImages.find(img => img.id === testimonial.imageId);
                  return (
                    <CarouselItem key={testimonial.id}>
                      <div className="text-center flex flex-col items-center">
                        {image && (
                          <div className="relative w-32 h-32 md:w-40 md:h-40 mb-6">
                            <Image
                              src={image.imageUrl}
                              alt={testimonial.name}
                              width={160}
                              height={160}
                              className="rounded-full object-cover w-full h-full"
                              data-ai-hint={image.imageHint}
                            />
                          </div>
                        )}
                        <blockquote className="max-w-2xl mx-auto text-xl md:text-2xl text-muted-foreground mb-4">
                          <p>"{testimonial.quote}"</p>
                        </blockquote>
                        <Button asChild variant="link">
                            <Link href={testimonial.link.href}>{testimonial.link.label}</Link>
                        </Button>
                      </div>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
              <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2" />
              <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2" />
            </Carousel>
            <div className="flex justify-center gap-2 mt-8">
                {TESTIMONIALS.map((_, index) => (
                    <button
                    key={index}
                    onClick={() => scrollTo(index)}
                    className={`h-2 w-2 rounded-full transition-colors ${current === index ? 'bg-accent' : 'bg-muted'}`}
                    aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </div>
      </div>
    </section>
  );
}
