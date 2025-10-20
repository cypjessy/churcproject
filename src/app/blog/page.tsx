"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';
import { CodeEntryDialog } from '@/components/blog/code-entry-dialog';

export default function BlogPage() {
  const [isCodeDialogOpen, setIsCodeDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleCorrectCode = () => {
    setIsEditMode(true);
    setIsCodeDialogOpen(false);
  };

  return (
    <>
      <CodeEntryDialog
        isOpen={isCodeDialogOpen}
        onOpenChange={setIsCodeDialogOpen}
        onCorrectCode={handleCorrectCode}
      />
      <div className="min-h-screen bg-background text-foreground p-8">
        <div className="container mx-auto">
          <div className="flex justify-end mb-8">
            <Button variant="outline" onClick={() => setIsCodeDialogOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Page
            </Button>
          </div>
          {isEditMode ? (
            <div className="w-full h-[60vh] rounded-lg border-2 border-dashed border-green-500 flex items-center justify-center bg-green-500/10">
              <p className="text-green-400 font-bold text-2xl">Edit Mode Enabled</p>
            </div>
          ) : (
            <div className="w-full h-[60vh] rounded-lg border-2 border-dashed border-border flex items-center justify-center">
              <p className="text-muted-foreground">Content area</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
