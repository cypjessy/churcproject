
'use client';

import { useUser, useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { LogOut } from 'lucide-react';
import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    // The useEffect above will handle the redirect.
  };

  if (isUserLoading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Loading Admin Dashboard...</p>
            </div>
        </div>
    );
  }

  if (!user) {
    return null; // or a redirect component
  }

  return (
    <div className="min-h-screen w-full bg-white">
        <div className="min-h-screen pt-8">
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-md">
                <div className="container mx-auto px-4 sm:px-6 lg:p-4 flex justify-between items-center">
                    <nav className="flex items-center gap-2 md:gap-4">
                        <Link href="/admin" className="text-base md:text-lg font-semibold text-gray-800 dark:text-white">Dashboard</Link>
                        <Link href="/admin/appointments" className="hidden md:block text-sm text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary">Appointments</Link>
                        <Link href="/admin/events" className="hidden md:block text-sm text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary">Events</Link>
                        <Link href="/admin/members" className="hidden md:block text-sm text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary">Members</Link>
                        <Link href="/" className="text-sm text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary">Site</Link>
                    </nav>
                    <Button variant="ghost" onClick={handleSignOut} className="text-sm">
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                    </Button>
                </div>
            </header>
            <main className="container mx-auto p-4 sm:p-6 lg:p-8 mt-16">
                {children}
            </main>
        </div>
    </div>
  );
}
