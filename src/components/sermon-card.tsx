import Image from 'next/image';
import Link from 'next/link';
import { Youtube, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Sermon } from '@/lib/types';
import { format } from 'date-fns';

type SermonCardProps = {
  sermon: Sermon;
};

export function SermonCard({ sermon }: SermonCardProps) {
  const placeholderImage = PlaceHolderImages.find((img) => img.id === sermon.imageId);
  const formattedDate = format(new Date(sermon.date), 'MMMM d, yyyy');

  return (
    <Card className="flex flex-col overflow-hidden bg-card/60 dark:bg-card/30 backdrop-blur-lg border transition-all hover:shadow-xl">
      <CardHeader>
        {placeholderImage && (
          <div className="aspect-[3/2] relative mb-4">
            <Image
              src={placeholderImage.imageUrl}
              alt={placeholderImage.description}
              fill
              className="object-cover rounded-t-lg"
              data-ai-hint={placeholderImage.imageHint}
            />
          </div>
        )}
        <Badge variant="secondary" className="w-fit">{sermon.speaker}</Badge>
        <CardTitle className="font-headline text-2xl mt-2">{sermon.title}</CardTitle>
        <CardDescription>{formattedDate}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground text-sm line-clamp-3">{sermon.summary}</p>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href={sermon.videoUrl} target="_blank" rel="noopener noreferrer">
            <Youtube className="mr-2 h-4 w-4" />
            Watch Sermon
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
