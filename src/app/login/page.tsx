'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SpiritualLoader } from '@/components/spiritual-loader';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleEnter = () => {
    setIsLoading(true);
    router.push('/admin');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Admin Portal
          </CardTitle>
          <CardDescription>
            Access the dashboard to manage website content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <Button onClick={handleEnter} className="w-full" disabled={isLoading}>
              {isLoading && (
                <SpiritualLoader className="mr-2 h-4 w-4" />
              )}
              Enter Admin Portal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
