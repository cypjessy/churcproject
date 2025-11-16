
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { UploadCloud, Clapperboard, Wifi } from 'lucide-react';
import { SermonCard } from '@/components/admin/sermons/sermon-card';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc, getDocs, collection, query, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { Sermon } from '@/contexts/admin-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SermonsPage() {
  const { 
    setUploadSermonSheetOpen,
    setSelectedSermon,
    setEditSermonSheetOpen,
  } = useAdmin();

  const firestore = useFirestore();
  const { toast } = useToast();
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSermons = useCallback(async () => {
    if (!firestore) return;
    setIsLoading(true);
    try {
      const sermonsQuery = query(collection(firestore, 'sermons'), orderBy('date', 'desc'));
      const querySnapshot = await getDocs(sermonsQuery);
      const sermonsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Sermon[];
      setSermons(sermonsData);
    } catch (e: any) {
      toast({ title: "Error fetching sermons", description: e.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [firestore, toast]);

  useEffect(() => {
    fetchSermons();
  }, [fetchSermons]);

  const handleEditSermon = (sermon: Sermon) => {
    setSelectedSermon(sermon);
    setEditSermonSheetOpen(true);
  };

  const handleDeleteSermon = async (sermonId: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'sermons', sermonId));
      toast({ title: "Sermon Deleted", description: "The sermon has been successfully removed." });
      fetchSermons(); // Refetch after delete
    } catch (e: any) {
      toast({ title: "Error deleting sermon", description: e.message, variant: "destructive" });
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-800 to-orange-600 dark:from-orange-400 dark:to-orange-300 bg-clip-text text-transparent">
            Sermon Archive
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            View and manage manually uploaded sermon recordings.
          </p>
        </div>
        <Button onClick={() => setUploadSermonSheetOpen(true)} className="transition-transform hover:scale-105 bg-gradient-to-r from-primary to-primary/80 shadow-lg hover:shadow-primary/40">
          <UploadCloud className="mr-2 h-4 w-4" />
          Upload Sermon
        </Button>
      </div>

       <Alert className="border-cyan-500/50 text-cyan-400">
          <Wifi className="h-4 w-4" />
          <AlertTitle>Automation Notice</AlertTitle>
          <AlertDescription>
            The main website's "Latest Message" section now updates automatically from your YouTube channel. This archive is for manual uploads and special cases.
          </AlertDescription>
        </Alert>
      
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-2xl shadow-lg overflow-hidden bg-slate-900/50 border-white/10">
              <Skeleton className="aspect-video w-full" />
              <div className="p-6">
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : sermons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sermons.map((sermon) => (
              <SermonCard 
                key={sermon.id} 
                sermon={sermon} 
                onEdit={handleEditSermon}
                onDelete={handleDeleteSermon}
              />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
          <Clapperboard className="h-16 w-16 text-slate-400 dark:text-slate-500 mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">No Manual Sermons Yet</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-2 mb-6">
              Your manual sermon archive is empty. Use the button above to add one.
          </p>
          <Button onClick={() => setUploadSermonSheetOpen(true)} className="transition-transform hover:scale-105 bg-gradient-to-r from-primary to-primary/80 shadow-lg hover:shadow-primary/40">
              <UploadCloud className="mr-2 h-4 w-4" />
              Upload First Sermon
          </Button>
        </div>
      )}
    </div>
  );
}
