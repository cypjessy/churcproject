
'use client';

import React, { useEffect } from 'react';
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
import { AddUsherDialog } from './ushering/add-usher-dialog';
import { AddSecurityMemberDialog } from './security/add-security-member-dialog';
import { AddChoirMemberDialog } from './choir/add-choir-member-dialog';
import { AddSanctuaryKeeperDialog } from './sanctuary-keepers/add-sanctuary-keeper-dialog';
import { AddTeenMemberDialog } from './teens/add-teen-member-dialog';
import { AddSundaySchoolMemberDialog } from './sunday-school/add-sunday-school-member-dialog';
import { AddProtocolMemberDialog } from './protocols/add-protocol-member-dialog';
import { AddToFamilyDialog } from '@/components/admin/members/add-to-family-dialog';
import { useRouter, usePathname } from 'next/navigation';
import ChurchLoader from '../ChurchLoader';

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { 
    currentUserRole,
    isLoading,
    isDataLoading,
    refetchMembers,
    isAddMemberSheetOpen,
    setAddMemberSheetOpen,
    isAddToFamilyDialogOpen,
    setAddToFamilyDialogOpen,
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
    isAddUsherDialogOpen,
    setAddUsherDialogOpen,
    isAddSecurityMemberDialogOpen,
    setAddSecurityMemberDialogOpen,
    isAddChoirMemberDialogOpen,
    setAddChoirMemberDialogOpen,
    isAddSanctuaryKeeperDialogOpen,
    setAddSanctuaryKeeperDialogOpen,
    isAddTeenMemberDialogOpen,
    setAddTeenMemberDialogOpen,
    isAddSundaySchoolMemberDialogOpen,
    setAddSundaySchoolMemberDialogOpen,
    isAddProtocolMemberDialogOpen,
    setAddProtocolMemberDialogOpen,
  } = useAdmin();

  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
        if (currentUserRole?.role === 'leader' && currentUserRole.department) {
            const leaderPath = `/admin/${currentUserRole.department.replace(/\s+/g, '-').toLowerCase()}`;
            if (pathname !== leaderPath) {
                router.replace(leaderPath);
            }
        } else if (currentUserRole?.role === 'gallery') {
            if (pathname !== '/admin/gallery') {
                router.replace('/admin/gallery');
            }
        }
    }
  }, [isLoading, currentUserRole, pathname, router]);

  // While context is loading or during redirect, show a loader
  if (isLoading || (currentUserRole?.role === 'leader' && pathname !== `/admin/${currentUserRole.department?.replace(/\s+/g, '-').toLowerCase()}`) || (currentUserRole?.role === 'gallery' && pathname !== '/admin/gallery')) {
    return <ChurchLoader message="Verifying permissions..." />;
  }

  const renderContent = () => {
    if (isDataLoading) {
        return <ChurchLoader message="Loading Church Data..." />;
    }
    return children;
  }

  return (
    <>
      <div>
        <AdminSidebar />
        <div className="lg:ml-64 transition-all duration-300 ease-in-out">
          <header className="sticky top-0 z-20 flex justify-between items-center h-20 px-4 md:px-8 bg-background/50 backdrop-blur-xl border-b border-white/10">
            <Button 
                variant="ghost" 
                size="icon" 
                className="lg:hidden h-10 w-10 rounded-full" 
                onClick={toggleSidebar}
            >
                <AnimatedHamburgerIcon open={isSidebarOpen} color="currentColor"/>
                <span className="sr-only">Toggle Sidebar</span>
              </Button>
              <div className="ml-auto">
                  <AdminHeader />
              </div>
          </header>
          <main className="px-4 md:px-8 py-8">
              {renderContent()}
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
      <AddToFamilyDialog
        isOpen={isAddToFamilyDialogOpen}
        onOpenChange={setAddToFamilyDialogOpen}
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
      <AddUsherDialog
        isOpen={isAddUsherDialogOpen}
        onOpenChange={setAddUsherDialogOpen}
      />
      <AddSecurityMemberDialog
        isOpen={isAddSecurityMemberDialogOpen}
        onOpenChange={setAddSecurityMemberDialogOpen}
      />
      <AddChoirMemberDialog
        isOpen={isAddChoirMemberDialogOpen}
        onOpenChange={setAddChoirMemberDialogOpen}
      />
      <AddSanctuaryKeeperDialog
        isOpen={isAddSanctuaryKeeperDialogOpen}
        onOpenChange={setAddSanctuaryKeeperDialogOpen}
      />
      <AddTeenMemberDialog
        isOpen={isAddTeenMemberDialogOpen}
        onOpenChange={setAddTeenMemberDialogOpen}
      />
      <AddSundaySchoolMemberDialog
        isOpen={isAddSundaySchoolMemberDialogOpen}
        onOpenChange={setAddSundaySchoolMemberDialogOpen}
      />
      <AddProtocolMemberDialog
        isOpen={isAddProtocolMemberDialogOpen}
        onOpenChange={setAddProtocolMemberDialogOpen}
      />
    </>
  );
}
