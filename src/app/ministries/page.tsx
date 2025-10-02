
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MINISTRIES } from '@/lib/placeholder-data';
import { Mail } from 'lucide-react';

export default function MinistriesPage() {
    const heroImage = PlaceHolderImages.find(img => img.id === 'ministries-hero');

    return (
        <div className="max-w-7xl mx-auto px-4">
            <section className="relative py-24 md:py-32 bg-secondary">
                {heroImage && (
                    <Image
                        src={heroImage.imageUrl}
                        alt={heroImage.description}
                        fill
                        className="object-cover"
                        data-ai-hint={heroImage.imageHint}
                    />
                )}
                <div className="absolute inset-0 bg-primary/70"></div>
                <div className="relative max-w-7xl mx-auto px-4 text-center text-primary-foreground">
                    <h1 className="font-headline text-4xl md:text-6xl font-bold">Our Ministries</h1>
                    <p className="mt-4 max-w-3xl mx-auto text-lg text-primary-foreground/90">
                        Find your place to connect, grow, and serve within our church family.
                    </p>
                </div>
            </section>

            <section className="py-16 md:py-24">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                        {MINISTRIES.map((ministry) => (
                            <Card key={ministry.id} className="flex flex-col">
                                <CardHeader>
                                    <CardTitle className="font-headline text-2xl">{ministry.title}</CardTitle>
                                    <CardDescription>Led by {ministry.leader}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-muted-foreground">{ministry.description}</p>
                                </CardContent>
                                <CardContent>
                                    <a href={`mailto:${ministry.contact}`} className="flex items-center text-sm text-primary hover:underline">
                                        <Mail className="mr-2 h-4 w-4" />
                                        Contact Leader
                                    </a>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
