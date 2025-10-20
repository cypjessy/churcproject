
'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { Calendar as CalendarIcon, UploadCloud, File, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useFirestore } from '@/firebase';
import { collection, writeBatch, doc, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

interface FileUpload extends File {
  preview: string;
  progress: number;
}

export function ImageDropzone() {
  const [files, setFiles] = useState<FileUpload[]>([]);
  const [sundayDate, setSundayDate] = useState<Date | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: FileUpload[] = acceptedFiles.map(file => Object.assign(file, {
      preview: URL.createObjectURL(file),
      progress: 0,
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/webp': [],
      'image/jpg': [],
    }
  });

  const removeFile = (file: File) => {
    setFiles(prev => prev.filter(f => f !== file));
  };
  
  const removeAll = () => {
    setFiles([]);
  };

  const handleUpload = async () => {
    if (!sundayDate) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select a Sunday date first.' });
      return;
    }
    if (files.length === 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please add at least one image file.' });
      return;
    }
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service not available.' });
      return;
    }

    setIsSubmitting(true);
    const storage = getStorage();

    const uploadPromises = files.map((file, index) => {
      return new Promise<string>((resolve, reject) => {
        const storageRef = ref(storage, `gallery/${Date.now()}-${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setFiles(prev => prev.map((f, i) => i === index ? { ...f, progress } : f));
          },
          (error) => {
            console.error(`Upload failed for ${file.name}:`, error);
            reject(error);
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadURL);
            } catch (error) {
              console.error(`Failed to get download URL for ${file.name}:`, error);
              reject(error);
            }
          }
        );
      });
    });

    try {
      const downloadURLs = await Promise.all(uploadPromises);

      const batch = writeBatch(firestore);
      const galleryColRef = collection(firestore, 'gallery');

      downloadURLs.forEach(url => {
        const docRef = doc(galleryColRef);
        batch.set(docRef, {
          sundayDate,
          imageUrl: url,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();

      toast({
        title: 'Upload Successful!',
        description: `${files.length} image(s) have been added to the gallery.`,
      });
      removeAll();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: error.message || 'An error occurred during the upload.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div {...getRootProps()} className={cn(
        "group relative grid h-48 w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-muted-foreground/25 px-5 py-2.5 text-center transition hover:bg-muted/25",
        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        isDragActive && "border-primary"
      )}>
        <input {...getInputProps()} />
        <div className="space-y-2">
            <div className="flex justify-center">
                <UploadCloud className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium text-foreground">
              Drag & drop images here, or click to select files
            </p>
            <p className="text-sm text-muted-foreground">
              Accepted formats: JPG, JPEG, PNG, WEBP
            </p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-lg font-semibold text-foreground">Files to Upload</p>
            <Button variant="outline" size="sm" onClick={removeAll} disabled={isSubmitting}>
              Remove All
            </Button>
          </div>
          <div className="space-y-3">
            {files.map((file, i) => (
              <div key={file.name + i} className="flex items-center justify-between gap-4 rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <File className="h-6 w-6 text-muted-foreground"/>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">{file.name}</span>
                    <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</span>
                  </div>
                </div>
                 <div className="flex items-center gap-4 w-1/3">
                    <Progress value={file.progress} className="w-full h-2" />
                    <Button variant="ghost" size="icon" onClick={() => removeFile(file)} disabled={isSubmitting}>
                        <X className="h-5 w-5"/>
                    </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn("w-full sm:w-[280px] justify-start text-left font-normal", !sundayDate && "text-muted-foreground")}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {sundayDate ? format(sundayDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={sundayDate}
                        onSelect={setSundayDate}
                        disabled={(date) => date > new Date()}
                        initialFocus
                    />
                </PopoverContent>
              </Popover>
              <Button onClick={handleUpload} disabled={isSubmitting || !sundayDate} className="w-full sm:w-auto">
                {isSubmitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</>
                ) : (
                    <><UploadCloud className="mr-2 h-4 w-4" /> Upload {files.length} file(s)</>
                )}
              </Button>
          </div>
        </div>
      )}
    </div>
  )
}
