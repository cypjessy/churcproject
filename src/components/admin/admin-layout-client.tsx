
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminHeader } from '@/components/admin/admin-header';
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
  } = useAdmin();

  return (
    <div className="flex h-screen bg-muted/20">
      <AdminSidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </div>
      </main>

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
