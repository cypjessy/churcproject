
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AddMemberSheet } from '@/components/admin/members/add-member-sheet';
import { CreateEventSheet } from '@/components/admin/events/create-event-sheet';
import { UploadSermonSheet } from '@/components/admin/sermons/upload-sermon-sheet';
import { AddHomeChurchSheet } from './home-churches/add-home-church-sheet';
import { EditHomeChurchSheet } from './home-churches/edit-home-church-sheet';
import { EditSermonSheet } from './sermons/edit-sermon-sheet';
import { EditEventSheet } from './events/edit-event-sheet';
import { useTheme } from '@/contexts/theme-context';
import { Button } from '../ui/button';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AdminHeader } from './admin-header';
import { AnimatedHamburgerIcon } from './AnimatedHamburgerIcon';

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { 
    refetchMembers,
    isAddMemberSheetOpen,
    setAddMemberSheetOpen,
    isCreateEventSheetOpen,
    setCreateEventSheetOpen,
    isUploadSermonSheetOpen,
    setUploadSermonSheetOpen,
    isAddHomeChurchSheetOpen,
    setAddHomeChurchSheetOpen,
    isEditHomeChurchSheetOpen,
    setEditHomeChurchSheetOpen,
    selectedHomeChurch,
    isEditSermonSheetOpen,
    setEditSermonSheetOpen,
    selectedSermon,
    isEditEventSheetOpen,
    setEditEventSheetOpen,
    selectedEvent,
    isSidebarOpen,
    setSidebarOpen,
    toggleSidebar,
  } = useAdmin();

  const { theme, setTheme } = useTheme();

  return (
    <>
      <div className="flex h-screen bg-transparent">
        <AdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="flex justify-between items-center h-16 px-4 md:px-8 flex-shrink-0">
            <Button 
                variant="ghost" 
                size="icon" 
                className="lg:hidden h-10 w-10 rounded-full bg-black/20 text-white backdrop-blur-sm border border-white/10 hover:bg-black/40" 
                onClick={toggleSidebar}
            >
                <AnimatedHamburgerIcon open={isSidebarOpen} color="white"/>
                <span className="sr-only">Toggle Sidebar</span>
              </Button>
              <div className="ml-auto">
                  <AdminHeader />
              </div>
          </header>
          <main className="flex-1 overflow-y-auto px-4 md:px-8">
              {children}
          </main>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      <div 
        onClick={() => setSidebarOpen(false)}
        className={cn(
            'fixed inset-0 z-30 bg-black/50 transition-opacity duration-300 lg:hidden',
            isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
      />

       <div className="fixed bottom-4 right-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="rounded-full w-12 h-12 shadow-lg bg-background/80 backdrop-blur-sm"
        >
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>

      {/* Global Sheets */}
      <AddMemberSheet 
        isOpen={isAddMemberSheetOpen}
        onOpenChange={setAddMemberSheetOpen}
        onMemberAdded={refetchMembers}
      />
      <CreateEventSheet 
        isOpen={isCreateEventSheetOpen}
        onOpenChange={setCreateEventSheetOpen}
      />
      <UploadSermonSheet 
        isOpen={isUploadSermonSheetOpen}
        onOpenChange={setUploadSermonSheetOpen}
      />
      <AddHomeChurchSheet
        isOpen={isAddHomeChurchSheetOpen}
        onOpenChange={setAddHomeChurchSheetOpen}
      />
      <EditHomeChurchSheet
        isOpen={isEditHomeChurchSheetOpen}
        onOpenChange={setEditHomeChurchSheetOpen}
        homeChurch={selectedHomeChurch}
      />
      <EditSermonSheet
        isOpen={isEditSermonSheetOpen}
        onOpenChange={setEditSermonSheetOpen}
        sermon={selectedSermon}
      />
       <EditEventSheet
        isOpen={isEditEventSheetOpen}
        onOpenChange={setEditEventSheetOpen}
        event={selectedEvent}
      />
    </>
  );
}
