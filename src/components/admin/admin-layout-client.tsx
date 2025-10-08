'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminHeader } from '@/components/admin/admin-header';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/use-media-query';
import { AddMemberSheet } from '@/components/admin/members/add-member-sheet';
import { CreateEventSheet } from '@/components/admin/events/create-event-sheet';
import { UploadSermonSheet } from '@/components/admin/sermons/upload-sermon-sheet';
import { AddHomeChurchSheet } from './home-churches/add-home-church-sheet';
import { EditHomeChurchSheet } from './home-churches/edit-home-church-sheet';
import { EditSermonSheet } from './sermons/edit-sermon-sheet';
import { EditEventSheet } from './events/edit-event-sheet';

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { 
    isSidebarOpen, 
    setSidebarOpen, 
    refetchMembers,
    // Add Member
    isAddMemberSheetOpen,
    setAddMemberSheetOpen,
    // Create Event
    isCreateEventSheetOpen,
    setCreateEventSheetOpen,
    // Upload Sermon
    isUploadSermonSheetOpen,
    setUploadSermonSheetOpen,
    // Add Home Church
    isAddHomeChurchSheetOpen,
    setAddHomeChurchSheetOpen,
    // Edit Home Church
    isEditHomeChurchSheetOpen,
    setEditHomeChurchSheetOpen,
    selectedHomeChurch,
    // Edit Sermon
    isEditSermonSheetOpen,
    setEditSermonSheetOpen,
    selectedSermon,
    // Edit Event
    isEditEventSheetOpen,
    setEditEventSheetOpen,
    selectedEvent,
  } = useAdmin();
  const isMobile = useMediaQuery('(max-width: 1023px)');

  return (
    <div className="min-h-screen w-full bg-slate-100 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <AdminSidebar />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={isSidebarOpen && isMobile} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 w-72 border-r-0">
          <SheetHeader>
            <SheetTitle className="sr-only">Admin Menu</SheetTitle>
          </SheetHeader>
          <AdminSidebar />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-72">
        <AdminHeader />
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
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
    </div>
  );
}
