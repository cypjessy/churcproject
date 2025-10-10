
// app/admin/layout.tsx - Premium Admin Layout
'use client';

import React, { useState, useEffect } from 'react';
import { AdminProvider } from '@/contexts/admin-context';
import AdminLayoutClient from '@/components/admin/admin-layout-client';
import { Toaster } from 'sonner';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '@/contexts/theme-context';
import { CommandMenu } from '@/components/ui/command-menu';
import { SessionProvider } from '@/contexts/session-context';
import { AnalyticsProvider } from '@/contexts/analytics-context';

// Loading component for initial suspense
function AdminLayoutLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 dark:from-slate-900 dark:via-blue-950/30 dark:to-purple-950/20 flex items-center justify-center">
      <div className="text-center">
        <div className="relative">
          {/* Animated logo */}
          <div className="w-20 h-20 mx-auto mb-6 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl animate-pulse"></div>
            <div className="absolute inset-2 bg-white/90 dark:bg-slate-900/90 rounded-xl flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
          
          {/* Loading text with animation */}
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            Loading Church Admin
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Preparing your command center...
          </p>
          
          {/* Progress bar */}
          <div className="mt-6 w-48 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-1.5 rounded-full animate-pulse w-3/4"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading with enhanced timing
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  // Enhanced error boundary for layout
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
      console.error('Admin Layout Error:', event.error);
      // You can integrate with your error reporting service here
    });
  }

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider 
        attribute="class" 
        defaultTheme="system" 
        enableSystem 
        disableTransitionOnChange={false}
      >
        <SessionProvider>
          <AnalyticsProvider>
            <AdminProvider>
              {/* Global background with premium gradient */}
              <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 dark:from-slate-900 dark:via-blue-950/30 dark:to-purple-950/20">
                {isLoading ? (
                  <AdminLayoutLoading />
                ) : (
                  <>
                    <AdminLayoutClient>
                      {children}
                    </AdminLayoutClient>
                    
                    {/* Global Command Menu */}
                    <CommandMenu />
                    
                    {/* Enhanced Toaster with custom styles */}
                    <Toaster
                      theme="system"
                      position="top-right"
                      duration={4000}
                      closeButton
                      richColors
                      expand={false}
                      visibleToasts={3}
                      style={{
                        fontFamily: 'inherit',
                      }}
                      toastOptions={{
                        style: {
                          background: 'hsl(var(--background))',
                          color: 'hsl(var(--foreground))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '12px',
                          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                        },
                        classNames: {
                          toast: 'group toast-group',
                          title: 'text-sm font-semibold',
                          description: 'text-sm opacity-90',
                          actionButton: 'bg-blue-600 text-white',
                          cancelButton: 'bg-slate-200 text-slate-800',
                          closeButton: 'text-slate-500 hover:text-slate-700',
                          error: 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20',
                          success: 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20',
                          warning: 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/20',
                          info: 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20',
                          loading: 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50',
                        },
                      }}
                    />

                    {/* Global Background Decorations */}
                    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
                      {/* Animated gradient orbs */}
                      <div className="absolute -top-40 -right-32 w-96 h-96 bg-gradient-to-r from-blue-200/40 to-purple-200/40 dark:from-blue-800/10 dark:to-purple-800/10 rounded-full blur-3xl animate-pulse-slow"></div>
                      <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-gradient-to-r from-green-200/40 to-cyan-200/40 dark:from-green-800/10 dark:to-cyan-800/10 rounded-full blur-3xl animate-pulse-slow delay-1000"></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-slate-200/20 to-slate-300/20 dark:from-slate-700/10 dark:to-slate-600/10 rounded-full blur-3xl"></div>
                      
                      {/* Grid pattern overlay */}
                      <div 
                        className="absolute inset-0 opacity-20 dark:opacity-10"
                        style={{
                          backgroundImage: `
                            linear-gradient(rgba(100, 100, 100, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(100, 100, 100, 0.1) 1px, transparent 1px)
                          `,
                          backgroundSize: '50px 50px',
                        }}
                      ></div>
                    </div>

                    {/* Performance Monitoring */}
                    {process.env.NODE_ENV === 'development' && (
                      <div className="fixed bottom-4 left-4 z-50">
                        <div className="bg-black/80 text-white text-xs px-2 py-1 rounded-lg backdrop-blur-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                            <span>Admin Panel</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </AdminProvider>
          </AnalyticsProvider>
        </SessionProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
