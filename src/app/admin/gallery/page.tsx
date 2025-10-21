'use client';

import { Camera } from 'lucide-react';

export default function GalleryPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Camera className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gallery Management</h1>
          <p className="text-muted-foreground mt-1">Manage photos for the church gallery.</p>
        </div>
      </div>
      <div className="text-center py-20 border-2 border-dashed border-border rounded-lg">
        <p className="text-muted-foreground">Gallery management features will be available here.</p>
      </div>
    </div>
  );
}
