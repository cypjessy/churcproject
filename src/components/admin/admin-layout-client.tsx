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

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { 
    isSidebarOpen, 
    setSidebarOpen, 
    isAddMemberSheetOpen,
    setAddMemberSheetOpen,
    isCreateEventSheetOpen,
    setCreateEventSheetOpen,
    isUploadSermonSheetOpen,
    setUploadSermonSheetOpen,
    refetchMembers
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
    </div>
  );
}
