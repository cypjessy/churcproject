
'use client';

import { usePathname } from 'next/navigation';
import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';
import { ChatBubble } from '@/components/chat-bubble';
import { FirebaseClientProvider } from '@/firebase';
import Image from 'next/image';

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

  return (
    <html lang="en" className={cn('scroll-smooth', inter.variable)}>
      <body className={cn("bg-gray-50 text-gray-800 font-sans")}>
        {isAdminPage && (
           <Image
              src="https://i.postimg.cc/sgbHYtGg/pexels-minan1398-1406866.jpg"
              alt="Winding road through a forest"
              fill
              className="object-cover z-0"
              priority
            />
        )}
        <FirebaseClientProvider>
          {!isAdminPage && <Header />}
          <main className={cn(isAdminPage && 'relative z-10')}>{children}</main>
          {!isAdminPage && <Footer />}
          <ChatBubble />
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
