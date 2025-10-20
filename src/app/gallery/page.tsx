
'use client';

import React, { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { GalleryImage } from '@/contexts/admin-context';
import { format } from 'date-fns';

export default function GalleryPage() {
    const firestore = useFirestore();
    const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

    const galleryQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'gallery'), orderBy('sundayDate', 'desc'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: images, isLoading } = useCollection<GalleryImage>(galleryQuery);

    const groupedImages = useMemo(() => {
        if (!images) return {};
        return images.reduce((acc, image) => {
            const date = image.sundayDate instanceof Timestamp ? image.sundayDate.toDate() : new Date(image.sundayDate);
            const dateString = format(date, 'yyyy-MM-dd');
            if (!acc[dateString]) {
                acc[dateString] = [];
            }
            acc[dateString].push(image);
            return acc;
        }, {} as Record<string, GalleryImage[]>);
    }, [images]);

    const handleDownload = (imageUrl: string) => {
        fetch(imageUrl)
            .then(response => response.blob())
            .then(blob => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = `gallery-image-${Date.now()}`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
            })
            .catch(() => alert('Could not download image.'));
    };

    return (
        <div className="bg-slate-900 text-white min-h-screen">
            <div className="relative h-64 md:h-80 bg-gradient-to-r from-blue-900/50 to-purple-900/50">
                <div className="absolute inset-0 bg-black/30" />
                <div className="container mx-auto px-6 h-full flex flex-col justify-center">
                     <Button asChild variant="ghost" className="mb-4 text-white hover:bg-white/10 hover:text-white px-2 self-start">
                        <Link href="/">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Home
                        </Link>
                    </Button>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white">Gallery</h1>
                    <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-3xl">
                        Explore moments from our church life, events, and services.
                    </p>
                </div>
            </div>
            
            <div className="container mx-auto px-6 py-12 md:py-16">
                 {isLoading ? (
                    <div className="space-y-12">
                        {[...Array(2)].map((_, i) => (
                             <div key={i}>
                                <Skeleton className="h-8 w-48 mb-4 bg-slate-800" />
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {[...Array(5)].map((_, j) => (
                                    <Skeleton key={j} className="aspect-square w-full rounded-xl bg-slate-800" />
                                ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : Object.keys(groupedImages).length > 0 ? (
                    <Dialog>
                        <div className="space-y-12">
                            {Object.entries(groupedImages).map(([date, imageGroup]) => (
                                <div key={date}>
                                    <h2 className="text-2xl font-bold text-primary mb-4">{format(new Date(date), 'MMMM do, yyyy')}</h2>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                        {imageGroup.map(image => (
                                            <DialogTrigger asChild key={image.id} onClick={() => setSelectedImage(image)}>
                                                <Card className="group relative aspect-square overflow-hidden rounded-xl cursor-pointer transition-all hover:scale-105 hover:shadow-2xl">
                                                    <Image
                                                        src={image.imageUrl}
                                                        alt={`Gallery image from ${date}`}
                                                        fill
                                                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                                                    />
                                                </Card>
                                            </DialogTrigger>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                         {selectedImage && (
                             <DialogContent className="max-w-5xl h-[90vh] bg-slate-900/80 backdrop-blur-lg border-primary/30 text-white flex flex-col">
                                <div className="relative flex-grow mt-8">
                                    <Image src={selectedImage.imageUrl} alt="Selected gallery image" fill className="object-contain" />
                                </div>
                                <div className="flex-shrink-0 pt-4 text-center">
                                    <p className="text-slate-400">Image from {selectedImage.sundayDate ? format(selectedImage.sundayDate.toDate(), 'MMMM do, yyyy') : ''}</p>
                                    <Button 
                                        onClick={() => handleDownload(selectedImage.imageUrl)}
                                        className="mt-4"
                                    >
                                        <Download className="mr-2 h-4 w-4" />
                                        Download Image
                                    </Button>
                                </div>
                            </DialogContent>
                        )}
                    </Dialog>
                ) : (
                    <div className="text-center py-20 text-slate-400">
                        <p>The gallery is currently empty. Check back soon for photos!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
