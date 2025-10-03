
import { EventCard } from '@/components/event-card';
import { EVENTS } from '@/lib/placeholder-data';
import { Calendar } from '@/components/ui/calendar';

export default function EventsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4">
      <section className="bg-secondary py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold">Church Events</h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
            There's always something happening at MOUNTAIN OF DELIVERANCE. Join us for fellowship, growth, and service.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-8">
                    <h2 className="font-headline text-3xl font-bold border-b pb-4 mb-8">Upcoming Events</h2>
                    {EVENTS.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
                <div className="lg:col-span-1">
                     <div className="sticky top-24">
                        <h2 className="font-headline text-3xl font-bold border-b pb-4 mb-8">Calendar</h2>
                        <div className="p-4 bg-card/60 dark:bg-card/30 backdrop-blur-lg border rounded-lg">
                           <Calendar
                            mode="single"
                            className="p-0"
                            />
                        </div>
                        <p className="text-sm text-muted-foreground mt-4">Select a date to see events. Note: This calendar is for display purposes.</p>
                     </div>
                </div>
            </div>
        </div>
      </section>
    </div>
  );
}
