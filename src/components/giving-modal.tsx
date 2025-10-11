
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
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';

interface GivingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  paybill: string;
  account: string;
  onCopyPaybill: () => void;
  onCopyAccount: () => void;
}

export function GivingModal({ 
  open, 
  onOpenChange, 
  title, 
  description, 
  paybill, 
  account, 
  onCopyPaybill, 
  onCopyAccount 
}: GivingModalProps) {
  const [copiedPaybill, setCopiedPaybill] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const handleCopy = (copyFn: () => void, setCopied: (isCopied: boolean) => void) => {
    copyFn();
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {description}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <h4 className="font-semibold">M-Pesa Paybill</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Go to M-PESA on your phone</li>
                <li>Select Lipa na M-PESA option</li>
                <li>Select Pay Bill option</li>
                <li>Enter Business no. <strong>{paybill}</strong></li>
                <li>Enter Account no. <strong>{account}</strong></li>
                <li>Enter the amount you wish to give</li>
                <li>Enter your M-PESA PIN and Send</li>
            </ol>
          </div>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">Paybill:</span>
                    <span className="font-mono text-lg">{paybill}</span>
                </div>
            </div>
            <Button variant="outline" size="icon" onClick={() => handleCopy(onCopyPaybill, setCopiedPaybill)}>
              {copiedPaybill ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">Account:</span>
                    <span className="font-mono text-lg">{account}</span>
                </div>
            </div>
            <Button variant="outline" size="icon" onClick={() => handleCopy(onCopyAccount, setCopiedAccount)}>
              {copiedAccount ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
