
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, writeBatch, doc, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud, Calendar as CalendarIcon } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const imageUploadSchema = z.object({
  sundayDate: z.date({ required_error: 'A date is required.' }),
  files: z.custom<FileList>().refine(files => files && files.length > 0, 'At least one image is required.'),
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
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const form = useForm<ImageUploadFormValues>({
    resolver: zodResolver(imageUploadSchema),
    defaultValues: {
      sundayDate: undefined,
      files: undefined,
    },
  });

  const handleClose = () => {
    form.reset();
    setUploadProgress(0);
    setSelectedFiles([]);
    onOpenChange(false);
  };

  const onSubmit = async (values: ImageUploadFormValues) => {
    if (!firestore || !values.files || values.files.length === 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select at least one image.' });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);
    
    const storage = getStorage();
    const filesToUpload = Array.from(values.files);
    
    try {
      const uploadPromises = filesToUpload.map((file) => {
        return new Promise<{ downloadURL: string }>((resolve, reject) => {
          const storageRef = ref(storage, `gallery/${Date.now()}-${file.name}`);
          const uploadTask = uploadBytesResumable(storageRef, file);

          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(progress);
            },
            (error) => {
              console.error(`Upload failed for ${file.name}:`, error);
              reject(new Error(`Upload failed for ${file.name}: ${error.message}`));
            },
            async () => {
              try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                resolve({ downloadURL });
              } catch (getUrlError) {
                console.error(`Failed to get download URL for ${file.name}:`, getUrlError);
                reject(new Error(`Failed to get download URL for ${file.name}`));
              }
            }
          );
        });
      });

      const uploadedFiles = await Promise.all(uploadPromises);

      setUploadProgress(100);

      const batch = writeBatch(firestore);
      const galleryColRef = collection(firestore, 'gallery');

      uploadedFiles.forEach(({ downloadURL }) => {
        const docRef = doc(galleryColRef);
        batch.set(docRef, {
          sundayDate: values.sundayDate,
          imageUrl: downloadURL,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();

      toast({
        title: 'Upload Successful!',
        description: `${filesToUpload.length} image(s) have been added to the gallery.`,
      });

      setTimeout(handleClose, 1000);

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: error.message || 'Could not upload images. Please check your network connection and storage rules.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Gallery Images</DialogTitle>
          <DialogDescription>
            Select a Sunday and upload multiple images for that day.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <FormField
                control={form.control}
                name="sundayDate"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Sunday Date</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={'outline'}
                            className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                            >
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date > new Date()}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
             />
             <FormField
              control={form.control}
              name="files"
              render={({ field: { onChange, value, ...fieldProps } }) => (
                 <FormItem>
                    <FormLabel>Images</FormLabel>
                    <FormControl>
                       <Input 
                         type="file" 
                         multiple 
                         accept="image/jpeg,image/png,image/webp,image/jpg"
                         onChange={(event) => {
                            if (event.target.files) {
                                onChange(event.target.files);
                                setSelectedFiles(Array.from(event.target.files));
                            }
                         }}
                         {...fieldProps}
                       />
                    </FormControl>
                    <FormMessage />
                </FormItem>
              )}
            />

            {selectedFiles.length > 0 && (
                <div className="space-y-2">
                    <p className="text-sm font-medium">Selected files ({selectedFiles.length}):</p>
                    <div className="max-h-24 overflow-y-auto space-y-1 pr-2">
                        {selectedFiles.map((file, i) => (
                            <div key={i} className="text-xs text-muted-foreground bg-muted/50 p-1 rounded-sm">{file.name}</div>
                        ))}
                    </div>
                </div>
            )}

            {isSubmitting && (
                <div className="space-y-2">
                    <Progress value={uploadProgress} />
                    <p className="text-sm text-center text-muted-foreground">
                        {uploadProgress < 100 ? `Uploading... ${Math.round(uploadProgress)}%` : 'Finalizing...'}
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
                Upload Images
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
