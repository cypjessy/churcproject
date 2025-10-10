
'use client';

import { usePathname } from 'next/navigation';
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith('/admin');
  const { isAppointmentSheetOpen, openAppointmentSheet, handleAppointmentSheetChange } = useAppointmentSheet();

  usePerformanceMonitoring();

  useEffect(() => {
    // This script will find and unregister any active service workers.
    // This is a one-time operation that ensures the browser fetches the latest site content.
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then(function (registrations) {
          for (let registration of registrations) {
            registration.unregister();
          }
        })
        .catch(function (err) {
          console.log('Service Worker unregistration failed: ', err);
        });
    }
  }, []);

  return (
    <html lang="en" className={cn('scroll-smooth', inter.variable)}>
       <head>
        <title>Dr. Mark Keitany - A Place of Hope & Community</title>
        <meta name="description" content="Experience God's love, find your purpose, and connect with a vibrant community of believers at Mountain of Deliverance Church Nakuru." />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#7c3aed" />
        <link rel="preconnect" href="https://i.postimg.cc" />
        <link rel="preconnect" href="https://www.youtube.com" />
      </head>
      <body className={cn(
        'font-sans antialiased', 
        inter.variable,
        isAdminPage ? 'admin-body' : ''
      )}>
        <FirebaseClientProvider>
          <ErrorBoundary>
            <AppointmentFormSheet
              open={isAppointmentSheetOpen}
              onOpenChange={handleAppointmentSheetChange}
            />
            {!isAdminPage && <Header onBookAppointmentClick={openAppointmentSheet} />}
             <main>
              {children}
            </main>
            {!isAdminPage && <Footer />}
            <SonnerToaster richColors theme="dark" />
          </ErrorBoundary>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
