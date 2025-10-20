
'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { UploadCloud, Image as ImageIcon, Trash2, Download, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { doc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, deleteObject } from "firebase/storage";
import { UploadImageSheet } from '@/components/admin/gallery/upload-image-sheet';
import type { GalleryImage } from '@/contexts/admin-context';

export default function GalleryPage() {
    const { galleryImages, isLoading } = useAdmin();
    const [isSheetOpen, setSheetOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
    const { toast } = useToast();
    const firestore = useFirestore();

    const handleDelete = async (image: GalleryImage) => {
        if (!firestore) return;
        const storage = getStorage();
        const imageRef = ref(storage, image.imageUrl);

        try {
            // Delete the image from Storage
            await deleteObject(imageRef);
            // Delete the document from Firestore
            await deleteDoc(doc(firestore, 'gallery', image.id));
            toast({ title: 'Image Deleted', description: 'The image has been successfully removed.' });
        } catch (error: any) {
            console.error("Error deleting image: ", error);
            // If deleting from storage fails, we might not want to delete from Firestore.
            // Or we handle partial failures. For now, we'll show a generic error.
            if (error.code === 'storage/object-not-found') {
                // If file doesn't exist in storage, just delete from Firestore.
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
                        Upload Image
                    </Button>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <Skeleton key={i} className="aspect-square w-full rounded-xl" />
                        ))}
                    </div>
                ) : galleryImages && galleryImages.length > 0 ? (
                    <Dialog>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {galleryImages.map((image) => (
                                <Card key={image.id} className="group relative overflow-hidden rounded-xl shadow-lg transition-all hover:shadow-2xl">
                                    <DialogTrigger asChild onClick={() => setSelectedImage(image)}>
                                        <Image
                                            src={image.imageUrl}
                                            alt={image.title}
                                            width={400}
                                            height={400}
                                            className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-110 cursor-pointer"
                                        />
                                    </DialogTrigger>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                    <div className="absolute bottom-0 left-0 right-0 p-4">
                                        <h3 className="text-white font-bold truncate">{image.title}</h3>
                                        <p className="text-xs text-slate-300 truncate">{image.description}</p>
                                    </div>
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
                                                   This action cannot be undone. This will permanently delete the image "{image.title}" from storage and the gallery.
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
                        {selectedImage && (
                             <DialogContent className="max-w-4xl">
                                <DialogHeader>
                                <DialogTitle>{selectedImage.title}</DialogTitle>
                                <DialogDescription>{selectedImage.description}</DialogDescription>
                                </DialogHeader>
                                <div className="relative aspect-video mt-4">
                                    <Image src={selectedImage.imageUrl} alt={selectedImage.title} fill className="object-contain rounded-md" />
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
                            Upload First Image
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}

    