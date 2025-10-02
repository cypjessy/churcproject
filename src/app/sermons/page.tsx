
import { SermonCard } from '@/components/sermon-card';
import { SERMONS } from '@/lib/placeholder-data';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function SermonsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4">
      <section className="bg-secondary py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold">Sermon Archive</h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
            Explore our library of past sermons. Find inspiration and guidance for your spiritual journey.
          </p>
          <div className="mt-8 max-w-lg mx-auto relative">
            <Input placeholder="Search sermons by title, speaker, or topic..." className="pl-10 h-12 text-base" />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SERMONS.map((sermon) => (
              <SermonCard key={sermon.id} sermon={sermon} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
