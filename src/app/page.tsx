
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { SERMONS, EVENTS } from "@/lib/placeholder-data";
import { SermonCard } from "@/components/sermon-card";
import { EventCard } from "@/components/event-card";
import { ScrollAnimation } from "@/components/scroll-animation";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  const latestSermons = SERMONS.slice(0, 3);
  const upcomingEvents = EVENTS.slice(0, 2);
  const joinUsImage = PlaceHolderImages.find(img => img.id === 'about-us');

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative h-[80vh] min-h-[600px] w-full flex items-center justify-center text-center text-primary-foreground">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
            src="https://videos.pexels.com/video-files/853760/853760-hd.mp4"
          />
          <div className="absolute top-0 left-0 w-full h-full bg-black/70"></div>
        </div>
        <div className="relative z-10 p-4">
          <h1 className="font-headline text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-tight drop-shadow-2xl">
            We want everyone everywhere
          </h1>
           <p className="mt-4 max-w-3xl mx-auto text-2xl md:text-3xl text-primary-foreground/90 drop-shadow-lg">
            to have an everyday relationship with Jesus.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/about">Get Involved</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="container">
          <div className="relative rounded-lg overflow-hidden">
            {joinUsImage && (
              <Image
                src={joinUsImage.imageUrl}
                alt={joinUsImage.description}
                fill
                className="object-cover scale-105 blur-sm"
                data-ai-hint={joinUsImage.imageHint}
              />
            )}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm"></div>
            <div className="relative z-10 p-12 md:p-20 text-center">
              <div className="max-w-xl mx-auto">
                <h2 className="font-headline text-4xl md:text-5xl font-bold">Join us this Sunday</h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  Every week, we gather to worship, learn, and grow together. We'd love for you to be a part of it.
                </p>
                <Button size="lg" className="mt-8" asChild>
                  <Link href="/events">Times & Locations</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ScrollAnimation>
        <section id="sermons" className="py-16 md:py-24 bg-background">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="font-headline text-4xl md:text-5xl font-bold">Latest Sermons</h2>
              <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
                Catch up on our recent messages of hope and inspiration.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {latestSermons.map((sermon) => (
                <SermonCard key={sermon.id} sermon={sermon} />
              ))}
            </div>
            <div className="text-center mt-12">
              <Button asChild variant="link">
                <Link href="/sermons">
                  View All Sermons <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </ScrollAnimation>

      <ScrollAnimation>
        <section id="events" className="py-16 md:py-24 bg-secondary">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="font-headline text-4xl md:text-5xl font-bold">Upcoming Events</h2>
              <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
                Get involved and connect with our community.
              </p>
            </div>
            <div className="space-y-8 max-w-4xl mx-auto">
              {upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
            <div className="text-center mt-12">
              <Button asChild variant="link">
                <Link href="/events">
                  See Full Calendar <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </ScrollAnimation>
    </div>
  );
}
