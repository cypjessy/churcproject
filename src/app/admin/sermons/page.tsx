
'use client';

import React from 'react';
import Link from 'next/link';
import { SermonsTable } from '@/components/admin/sermons/sermons-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { UploadCloud } from 'lucide-react';

export default function SermonsPage() {
  const { sermons, isLoading } = useAdmin();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-800 to-orange-600 dark:from-orange-400 dark:to-orange-300 bg-clip-text text-transparent">
            Sermon Archive
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            View, upload, and manage all sermon recordings.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/sermons/new">
            <UploadCloud className="mr-2 h-4 w-4" />
            Upload Sermon
          </Link>
        </Button>
      </div>
      
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <SermonsTable data={sermons} />
      )}
    </div>
  );
}
