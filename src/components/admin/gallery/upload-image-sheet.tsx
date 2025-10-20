
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud, File, CheckCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const imageUploadSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  description: z.string().optional(),
  file: z.instanceof(File, { message: 'Image is required.' })
         .refine(file => file.size <= 5 * 1024 * 1024, `Max file size is 5MB.`)
         .refine(file => ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type), "Only .jpg, .png, .gif, and .webp formats are supported."),
});

type ImageUploadFormValues = z.infer<typeof imageUploadSchema>;

interface UploadImageSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function UploadImageSheet({ isOpen, onOpenChange }: UploadImageSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const form = useForm<ImageUploadFormValues>({
    resolver: zodResolver(imageUploadSchema),
  });

  const fileRef = form.register("file");

  const handleClose = () => {
    form.reset();
    setUploadProgress(0);
    onOpenChange(false);
  };

  const onSubmit = async (values: ImageUploadFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service not available.' });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    const storage = getStorage();
    const storageRef = ref(storage, `gallery/${Date.now()}-${values.file.name}`);

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const snapshot = await uploadBytes(storageRef, values.file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      clearInterval(progressInterval);
      setUploadProgress(100);

      const galleryColRef = collection(firestore, 'gallery');
      await addDoc(galleryColRef, {
        title: values.title,
        description: values.description,
        imageUrl: downloadURL,
        createdAt: serverTimestamp(),
      });
      
      toast({
        title: 'Upload Successful!',
        description: `"${values.title}" has been added to the gallery.`,
      });

      setTimeout(() => {
        handleClose();
      }, 1000);

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: error.message || 'Could not upload the image.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload a New Image</DialogTitle>
          <DialogDescription>
            Select an image file and provide a title. This will be visible in the public gallery.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Sunday Service Highlights" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A brief description of the image..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="file"
              render={({ field }) => (
                 <FormItem>
                    <FormLabel>Image File</FormLabel>
                    <FormControl>
                       <Input type="file" {...fileRef} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
              )}
            />

            {isSubmitting && (
                <div className="space-y-2">
                    <Progress value={uploadProgress} />
                    <p className="text-sm text-center text-muted-foreground">
                        {uploadProgress < 100 ? 'Uploading...' : 'Finalizing...'}
                    </p>
                </div>
            )}

            <DialogFooter className="pt-4 gap-2">
              <Button variant="outline" type="button" onClick={handleClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UploadCloud className="mr-2 h-4 w-4" />
                )}
                Upload Image
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

    