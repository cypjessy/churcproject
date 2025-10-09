'use client';

import { usePathname } from 'next/navigation';
import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Inter } from 'next/font/google';
import { Toaster as SonnerToaster } from 'sonner';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { usePerformanceMonitoring } from '@/hooks/use-performance';
import { ErrorBoundary } from '@/components/error-boundary';
import { useEffect, useState } from 'react';
import { AppointmentFormSheet } from '@/components/appointment-form-sheet';
import { useAppointmentSheet } from '@/hooks/use-appointment-sheet';

// Add type declaration for gtag
declare const gtag: Function;

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// This is a client component, so we can't export metadata directly.
// We'll keep it here for reference but it won't be used.
// export const metadata: Metadata = {
//   title: 'Mountain of Deliverance Church Nakuru - A Place of Hope & Community',
//   description: 'Experience God\'s love, find your purpose, and connect with a vibrant community of believers.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith('/admin');
  const { isAppointmentSheetOpen, openAppointmentSheet, handleAppointmentSheetChange } = useAppointmentSheet();

  // Call the performance monitoring hook
  usePerformanceMonitoring();

  // Effect to register the service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(
          (registration) => {
            console.log('Service Worker registration successful with scope: ', registration.scope);
          },
          (err) => {
            console.log('Service Worker registration failed: ', err);
          }
        );
      });
    }
  }, []);

  return (
    <html lang="en" className={cn('scroll-smooth', inter.variable)}>
       <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#f6ad55" />
      </head>
      <body className={cn('text-white font-sans', inter.variable)}>
        <FirebaseClientProvider>
          <ErrorBoundary>
            <AppointmentFormSheet
              open={isAppointmentSheetOpen}
              onOpenChange={handleAppointmentSheetChange}
            />
            {!isAdminPage && <Header onBookAppointmentClick={openAppointmentSheet} />}
             <main>
              <div>{children}</div>
            </main>
            {!isAdminPage && <Footer />}
            <SonnerToaster richColors theme="dark" />
          </ErrorBoundary>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
