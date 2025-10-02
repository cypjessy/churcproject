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
    <Card className="flex flex-col overflow-hidden bg-card/60 dark:bg-card/30 backdrop-blur-lg border transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-105 group">
      <CardHeader>
        {placeholderImage && (
          <div className="aspect-[3/2] relative mb-4 overflow-hidden rounded-t-lg">
            <Image
              src={placeholderImage.imageUrl}
              alt={placeholderImage.description}
              fill
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-110"
              data-ai-hint={placeholderImage.imageHint}
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>
          </div>
        )}
        <Badge variant="secondary" className="w-fit transition-colors group-hover:bg-accent group-hover:text-accent-foreground">{sermon.speaker}</Badge>
        <CardTitle className="font-headline text-2xl mt-2">{sermon.title}</CardTitle>
        <CardDescription>{formattedDate}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground text-sm line-clamp-3">{sermon.summary}</p>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300">
          <Link href={sermon.videoUrl} target="_blank" rel="noopener noreferrer">
            <Youtube className="mr-2 h-4 w-4" />
            Watch Sermon
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
