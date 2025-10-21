
'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { getImage } from '@/lib/placeholder-images';
import Link from 'next/link';
import { Camera } from 'lucide-react';

export function GallerySection() {
    const galleryBgImage = getImage('gallery-bg');
    const driveLink = "https://drive.google.com/drive/folders/1fsoSuHJXyhF-a5L6G5y8Q1daGJx2-1DV?usp=drive_link";

    return (
        <section 
            id="gallery" 
            className="py-20 md:py-28 relative text-white"
        >
            <Image
                src={galleryBgImage.imageUrl}
                alt={galleryBgImage.description}
                fill
                className="object-cover"
                data-ai-hint={galleryBgImage.imageHint}
                sizes="100vw"
            />
            <div className="absolute inset-0 bg-black/70 z-0" />
            
            <div className="container mx-auto px-6 text-center relative z-10">
                <div className="max-w-3xl mx-auto">
                    <div className="mb-6">
                        <Camera className="h-12 w-12 mx-auto text-primary" />
                    </div>
                    <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Event Gallery</h2>
                    <p className="text-lg text-gray-300 mb-10">
                        Relive the moments. Browse and download photos from our recent services, conferences, and community events.
                    </p>
                    <Button size="lg" asChild className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 hover:scale-105">
                        <Link href={driveLink} target="_blank" rel="noopener noreferrer">
                            View Photo Gallery
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
