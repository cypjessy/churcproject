
'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { UploadCloud, Clapperboard, Wifi } from 'lucide-react';
import { SermonCard } from '@/components/admin/sermons/sermon-card';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { Sermon } from '@/contexts/admin-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getYoutubeStats } from '@/ai/flows/youtube-stats-flow';
import type { YoutubeStatsOutput } from '@/ai/flows/youtube-stats-flow';

export default function SermonsPage() {
  const { 
    sermons: manualSermons,
    isDataLoading: isAdminDataLoading,
    setUploadSermonSheetOpen,
    setSelectedSermon,
    setEditSermonSheetOpen,
  } = useAdmin();

  const [youtubeSermons, setYoutubeSermons] = useState<YoutubeStatsOutput['latestVideos']>([]);
  const [isFetchingYoutube, setIsFetchingYoutube] = useState(true);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);
  
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    const fetchSermonsFromYoutube = async () => {
      setIsFetchingYoutube(true);
      try {
        const stats = await getYoutubeStats();
        if (stats.latestVideos) {
          setYoutubeSermons(stats.latestVideos);
        }
      } catch (e: any) {
        setYoutubeError(e.message || "Failed to fetch YouTube sermons.");
      } finally {
        setIsFetchingYoutube(false);
      }
    };
    fetchSermonsFromYoutube();
  }, []);

  const handleEditSermon = (sermon: Sermon) => {
    setSelectedSermon(sermon);
    setEditSermonSheetOpen(true);
  };

  const handleDeleteSermon = async (sermonId: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'sermons', sermonId));
      toast({ title: "Sermon Deleted", description: "The sermon has been successfully removed." });
    } catch (e: any) {
      toast({ title: "Error deleting sermon", description: e.message, variant: "destructive" });
    }
  };

  const sortedSermons = useMemo(() => {
    const allSermons = [
      ...(youtubeSermons || []).map(s => ({...s, isFromYoutube: true})),
      ...(manualSermons || []).map(s => ({...s, isFromYoutube: false}))
    ];
    
    return allSermons.sort((a, b) => {
      const dateA = a.date instanceof Date ? a.date : a.date?.toDate ? a.date.toDate() : new Date(a.date);
      const dateB = b.date instanceof Date ? b.date : b.date?.toDate ? b.date.toDate() : new Date(b.date);
      return dateB.getTime() - dateA.getTime();
    });
  }, [youtubeSermons, manualSermons]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-800 to-orange-600 dark:from-orange-400 dark:to-orange-300 bg-clip-text text-transparent">
            Sermon Archive
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            View and manage sermons from YouTube and manual uploads.
          </p>
        </div>
        <Button onClick={() => setUploadSermonSheetOpen(true)} className="transition-transform hover:scale-105 bg-gradient-to-r from-primary to-primary/80 shadow-lg hover:shadow-primary/40">
          <UploadCloud className="mr-2 h-4 w-4" />
          Upload Manually
        </Button>
      </div>

       <Alert className="border-cyan-500/50 text-cyan-400">
          <Wifi className="h-4 w-4" />
          <AlertTitle>YouTube Sync is Active</AlertTitle>
          <AlertDescription>
            This page automatically displays the latest videos from your YouTube channel. Manual uploads are intended for special recordings not available on YouTube.
          </AlertDescription>
        </Alert>
      
      {isFetchingYoutube && sortedSermons.length === 0 ? (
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
      ) : sortedSermons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedSermons.map((sermon: any) => (
              <SermonCard 
                key={sermon.id} 
                sermon={sermon} 
                onEdit={sermon.isFromYoutube ? () => {} : handleEditSermon}
                onDelete={sermon.isFromYoutube ? () => {} : handleDeleteSermon}
                isEditable={!sermon.isFromYoutube}
              />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
          <Clapperboard className="h-16 w-16 text-slate-400 dark:text-slate-500 mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">No Sermons Found</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-2 mb-6">
              We couldn't find any sermons on YouTube or in the manual archive. Use the button above to add one.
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
