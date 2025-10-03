
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MINISTRIES } from '@/lib/placeholder-data';
import { Mail, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function MinistriesPage() {
    const ministryImages = ['ministry-hero-1', 'ministry-hero-2', 'ministry-hero-3'].map(id => PlaceHolderImages.find(img => img.id === id)).filter(Boolean);
    const ministry = MINISTRIES[0]; // Since there is only one

    return (
        <div>
            <section className="relative bg-secondary overflow-hidden">
                <div className="relative max-w-7xl mx-auto px-4 text-center text-primary-foreground py-24 md:py-32 z-20">
                    <h1 className="font-headline text-4xl md:text-6xl font-bold drop-shadow-lg">Our Ministry</h1>
                    <p className="mt-4 max-w-3xl mx-auto text-lg text-primary-foreground/90 drop-shadow-md">
                        Find your place to connect, grow, and serve within our church family.
                    </p>
                </div>
                <div className="absolute inset-0 w-full h-full grid grid-cols-3">
                    {ministryImages.map((image, index) => (
                        image && <div key={index} className="relative h-full">
                            <Image
                                src={image.imageUrl}
                                alt={image.description}
                                fill
                                className="object-cover"
                                data-ai-hint={image.imageHint}
                                priority={index === 1}
                            />
                        </div>
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                </div>
            </section>

            <section className="py-16 md:py-24">
                <div className="max-w-4xl mx-auto px-4">
                   {ministry ? (
                        <Card className="overflow-hidden">
                            <CardHeader className="bg-secondary p-8">
                                <div className="flex items-center gap-4">
                                    <div className="bg-primary text-primary-foreground p-3 rounded-full">
                                        <Users className="h-8 w-8" />
                                    </div>
                                    <div>
                                        <CardTitle className="font-headline text-3xl">{ministry.title}</CardTitle>
                                        <CardDescription className="text-lg">Led by {ministry.leader}</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-8 space-y-6">
                                <p className="text-muted-foreground text-lg leading-relaxed">{ministry.description}</p>
                                <div className="flex flex-col sm:flex-row gap-4">
                                     <Button asChild className="flex-1">
                                        <Link href="/contact">
                                            <Mail className="mr-2 h-4 w-4" />
                                            Get In Touch
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline" className="flex-1">
                                        <Link href="/about">
                                            Learn More About Us
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                   ) : (
                    <div className="text-center">
                        <p className="text-muted-foreground">No ministry information available at this time.</p>
                    </div>
                   )}
                </div>
            </section>
        </div>
    );
}
