"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="container mx-auto">
        <div className="flex justify-end mb-8">
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit Page
          </Button>
        </div>
        <div className="w-full h-[60vh] rounded-lg border-2 border-dashed border-border flex items-center justify-center">
            <p className="text-muted-foreground">Content area</p>
        </div>
      </div>
    </div>
  );
}
