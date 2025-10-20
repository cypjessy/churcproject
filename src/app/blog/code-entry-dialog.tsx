'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const EDIT_CODE = "1234";

interface CodeEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCorrectCode: () => void;
}

export function CodeEntryDialog({ open, onOpenChange, onCorrectCode }: CodeEntryDialogProps) {
  const [code, setCode] = useState('');
  const { toast } = useToast();

  const handleSubmit = () => {
    if (code === EDIT_CODE) {
      onCorrectCode();
      onOpenChange(false);
      toast({ title: "Edit mode enabled." });
    } else {
      toast({ title: "Incorrect Code", variant: "destructive" });
    }
    setCode('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enter Edit Code</DialogTitle>
          <DialogDescription>
            Please enter the code to enable editing on this page.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Input 
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter code..."
            type="password"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Submit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
