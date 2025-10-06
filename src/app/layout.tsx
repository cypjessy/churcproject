
import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';
import { ChatBubble } from '@/components/chat-bubble';
import { FirebaseClientProvider } from '@/firebase';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Mountain of Deliverance Church Nakuru - A Place of Hope & Community',
  description: 'Experience God\'s love, find your purpose, and connect with a vibrant community of believers.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn('scroll-smooth', inter.variable)}>
      <body className={cn("bg-gray-50 text-gray-800 font-sans")}>
        <FirebaseClientProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <ChatBubble />
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
