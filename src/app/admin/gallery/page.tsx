
'use client';

import React, { useState, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { UploadCloud, Image as ImageIcon, Trash2, Download } from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc, Timestamp } from 'firebase/firestore';
import { getStorage, ref, deleteObject } from "firebase/storage";
import { UploadImageSheet } from '@/components/admin/gallery/upload-image-sheet';
import type { GalleryImage } from '@/contexts/admin-context';
import { format } from 'date-fns';

export default function GalleryPage() {
    const { galleryImages, isLoading } = useAdmin();
    const [isSheetOpen, setSheetOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
    const { toast } = useToast();
    const firestore = useFirestore();

     const groupedImages = useMemo(() => {
        if (!galleryImages) return {};
        return galleryImages.reduce((acc, image) => {
            const date = image.sundayDate instanceof Timestamp ? image.sundayDate.toDate() : new Date(image.sundayDate);
            const dateString = format(date, 'yyyy-MM-dd');
            if (!acc[dateString]) {
                acc[dateString] = [];
            }
            acc[dateString].push(image);
            return acc;
        }, {} as Record<string, GalleryImage[]>);
    }, [galleryImages]);


    const handleDelete = async (image: GalleryImage) => {
        if (!firestore) return;
        const storage = getStorage();
        const imageRef = ref(storage, image.imageUrl);

        try {
            await deleteObject(imageRef);
            await deleteDoc(doc(firestore, 'gallery', image.id));
            toast({ title: 'Image Deleted', description: 'The image has been successfully removed.' });
        } catch (error: any) {
            console.error("Error deleting image: ", error);
            if (error.code === 'storage/object-not-found') {
                 await deleteDoc(doc(firestore, 'gallery', image.id));
                 toast({ title: 'Image record removed', description: 'The image was not found in storage, but the record was deleted.' });
            } else {
                 toast({ title: 'Deletion Failed', description: error.message, variant: 'destructive' });
            }
        }
    };
    
    return (
        <>
            <UploadImageSheet isOpen={isSheetOpen} onOpenChange={setSheetOpen} />
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Image Gallery</h1>
                        <p className="text-muted-foreground mt-2">
                            Upload and manage images for the public gallery.
                        </p>
                    </div>
                    <Button onClick={() => setSheetOpen(true)} className="transition-transform hover:scale-105">
                        <UploadCloud className="mr-2 h-4 w-4" />
                        Upload Images
                    </Button>
                </div>

                {isLoading ? (
                     <div className="space-y-8">
                        {[...Array(2)].map((_, i) => (
                            <div key={i}>
                                <Skeleton className="h-8 w-48 mb-4" />
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {[...Array(5)].map((_, j) => (
                                    <Skeleton key={j} className="aspect-square w-full rounded-xl" />
                                ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : Object.keys(groupedImages).length > 0 ? (
                    <Dialog>
                        <div className="space-y-8">
                            {Object.entries(groupedImages).map(([date, imageGroup]) => (
                                <div key={date}>
                                    <h2 className="text-2xl font-bold text-foreground mb-4">{format(new Date(date), 'MMMM do, yyyy')}</h2>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                        {imageGroup.map((image) => (
                                            <Card key={image.id} className="group relative overflow-hidden rounded-xl shadow-lg transition-all hover:shadow-2xl">
                                                <DialogTrigger asChild onClick={() => setSelectedImage(image)}>
                                                    <Image
                                                        src={image.imageUrl}
                                                        alt={`Gallery image for ${date}`}
                                                        width={400}
                                                        height={400}
                                                        className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-110 cursor-pointer"
                                                    />
                                                </DialogTrigger>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                            This action cannot be undone. This will permanently delete this image.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(image)} className="bg-destructive hover:bg-destructive/90">
                                                                Delete Image
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </Card>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {selectedImage && (
                             <DialogContent className="max-w-4xl">
                                <DialogHeader>
                                <DialogTitle>Image Preview</DialogTitle>
                                <DialogDescription>
                                    Uploaded on {selectedImage.createdAt ? format(selectedImage.createdAt.toDate(), 'PPP p') : 'N/A'} for the service on {selectedImage.sundayDate ? format(selectedImage.sundayDate.toDate(), 'PPP') : 'N/A'}.
                                </DialogDescription>
                                </DialogHeader>
                                <div className="relative aspect-video mt-4">
                                    <Image src={selectedImage.imageUrl} alt="Selected image" fill className="object-contain rounded-md" />
                                </div>
                                <div className="mt-4 flex justify-end gap-2">
                                     <Button variant="outline" asChild>
                                        <a href={selectedImage.imageUrl} download target="_blank" rel="noopener noreferrer">
                                            <Download className="mr-2 h-4 w-4" />
                                            Download
                                        </a>
                                    </Button>
                                </div>
                            </DialogContent>
                        )}
                    </Dialog>
                ) : (
                    <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        <ImageIcon className="h-16 w-16 text-slate-400 dark:text-slate-500 mb-4 mx-auto" />
                        <h3 className="text-xl font-semibold text-foreground">No Images in Gallery</h3>
                        <p className="text-muted-foreground max-w-sm mx-auto mt-2 mb-6">
                            Start building your gallery by uploading your first image.
                        </p>
                        <Button onClick={() => setSheetOpen(true)}>
                            <UploadCloud className="mr-2 h-4 w-4" />
                            Upload First Images
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}
