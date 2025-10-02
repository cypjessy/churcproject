import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { SERMONS, EVENTS } from "@/lib/placeholder-data";
import { SermonCard } from "@/components/sermon-card";
import { EventCard } from "@/components/event-card";

export default function Home() {
  const latestSermons = SERMONS.slice(0, 3);
  const upcomingEvents = EVENTS.slice(0, 2);

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative h-[80vh] min-h-[500px] w-full flex items-center justify-center text-center text-white">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
            src="https://videos.pexels.com/video-files/3254013/3254013-hd.mp4"
          />
          <div className="absolute top-0 left-0 w-full h-full bg-primary/70"></div>
        </div>
        <div className="relative z-10 p-4">
          <h1 className="font-headline text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-tight drop-shadow-2xl">
            Welcome to Sanctuary Online
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-primary-foreground/90 drop-shadow-lg">
            A community of faith, growing together in love and service.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/events">Join Us This Sunday</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-white border-white hover:bg-white hover:text-primary">
              <Link href="/about">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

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
            <Button asChild variant="link" className="text-accent-foreground hover:text-primary">
              <Link href="/sermons">
                View All Sermons <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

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
            <Button asChild variant="link" className="text-accent-foreground hover:text-primary">
              <Link href="/events">
                See Full Calendar <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
