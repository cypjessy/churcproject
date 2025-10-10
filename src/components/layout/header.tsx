
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Church, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { AdminLoginDialog } from '@/components/admin/admin-login-dialog';
import { MainSidebar } from './main-sidebar'; // Import the new component

interface HeaderProps {
  onBookAppointmentClick: () => void;
}

export function Header({ onBookAppointmentClick }: HeaderProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoginDialogOpen, setLoginDialogOpen] = React.useState(false);
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleAdminClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      router.push('/admin');
    } else {
      setLoginDialogOpen(true);
    }
    setIsOpen(false);
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    setIsOpen(false);
    router.push('/');
  };

  const handleBookAppointmentClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onBookAppointmentClick();
    setIsOpen(false);
  };

  return (
    <>
      <AdminLoginDialog
        open={isLoginDialogOpen}
        onOpenChange={setLoginDialogOpen}
      />
      <header
        className={cn(
          'fixed w-full top-0 z-50 transition-all duration-300 bg-transparent border-b-transparent'
        )}
      >
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
             <Link href="#home" className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <Church />
                <span>Dr Mark Keitany</span>
             </Link>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6 text-white" />}
            </Button>
          </div>
        </div>
      </header>

      <MainSidebar 
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        user={user}
        onAdminClick={handleAdminClick}
        onSignOut={handleSignOut}
        onBookAppointmentClick={handleBookAppointmentClick}
      />
    </>
  );
}
