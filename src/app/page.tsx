
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { SERMONS, EVENTS } from "@/lib/placeholder-data";
import { SermonCard } from "@/components/sermon-card";
import { EventCard } from "@/components/event-card";
import { ScrollAnimation } from "@/components/scroll-animation";
import { Testimonials } from "@/components/testimonials";
import { FeaturedContent } from "@/components/featured-content";
import { TopicCarousel } from "@/components/topic-carousel";
import { HeroVideo } from "@/components/hero-video";

export default function Home() {
  const latestSermons = SERMONS.slice(0, 3);
  const upcomingEvents = EVENTS.slice(0, 2);

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative h-screen w-full flex items-center justify-center text-center text-primary-foreground">
        <HeroVideo />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-black/80 via-black/50 to-black/80"></div>
        <div className="relative z-10 p-4 max-w-7xl mx-auto px-4">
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
            <Button size="lg" variant="secondary" asChild>
              <Link href="/give">Give Online</Link>
            </Button>
          </div>
        </div>
      </section>

      
        <section id="sermons" className="relative py-16 md:py-24 bg-background bg-cover bg-center bg-no-repeat" style={{backgroundImage: "url('https://i.postimg.cc/wTHBDJp3/Screenshot-598.png')"}}>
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
      

      <ScrollAnimation>
        <TopicCarousel />
      </ScrollAnimation>

      <ScrollAnimation>
        <Testimonials />
      </ScrollAnimation>

      <ScrollAnimation>
        <FeaturedContent />
      </ScrollAnimation>

      
        <section id="events" className="py-16 md:py-24 bg-secondary">
          <div className="max-w-7xl mx-auto px-4">
            <ScrollAnimation>
              <div className="text-center mb-12">
                <h2 className="font-headline text-4xl md:text-5xl font-bold">Upcoming Events</h2>
                <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
                  Get involved and connect with our community.
                </p>
              </div>
            </ScrollAnimation>
            <div className="space-y-8 max-w-4xl mx-auto">
              {upcomingEvents.map((event) => (
                <ScrollAnimation key={event.id}>
                  <EventCard event={event} />
                </ScrollAnimation>
              ))}
            </div>
            <ScrollAnimation>
              <div className="text-center mt-12">
                <Button asChild variant="link">
                  <Link href="/events">
                    See Full Calendar <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </ScrollAnimation>
          </div>
        </section>
      
    </div>
  );
}
