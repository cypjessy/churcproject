
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NAV_LINKS } from '@/lib/placeholder-data';
import { FaCross } from 'react-icons/fa';
import { Menu, LogOut } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useUser, useAuth } from '@/firebase';
import { AdminLoginDialog } from '@/components/admin-login-dialog';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';


export function Header() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [isLoginDialogOpen, setIsLoginDialogOpen] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleAdminClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      setIsLoginDialogOpen(true);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  }

  return (
    <>
      <AdminLoginDialog open={isLoginDialogOpen} onOpenChange={setIsLoginDialogOpen} />
      <header
        className={cn(
          'fixed w-full top-0 z-50 transition-all duration-300',
          isScrolled ? 'bg-white/10 backdrop-blur-md shadow-lg' : 'bg-transparent'
        )}
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div
              className={cn(
                'text-2xl font-bold transition-colors',
                isScrolled ? 'text-gray-900' : 'text-white'
              )}
            >
              <Link href="#home" className="flex items-center space-x-2">
                <FaCross
                  className={cn(
                    'transition-colors',
                    isScrolled ? 'text-yellow-600' : 'text-white'
                  )}
                />
                <span>Dr Mark Keitany</span>
              </Link>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex space-x-6 text-lg items-center">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'transition-colors text-sm',
                    isScrolled
                      ? 'text-gray-600 hover:text-yellow-600'
                      : 'text-white hover:text-yellow-400'
                  )}
                >
                  {link.label}
                </Link>
              ))}
               <Link
                  href="/register"
                  className={cn(
                    'transition-colors text-sm',
                    isScrolled
                      ? 'text-gray-600 hover:text-yellow-600'
                      : 'text-white hover:text-yellow-400'
                  )}
                >
                  Register
                </Link>
               <Link
                  href="/admin"
                  onClick={handleAdminClick}
                  className={cn(
                    'transition-colors text-sm',
                    isScrolled
                      ? 'text-gray-600 hover:text-yellow-600'
                      : 'text-white hover:text-yellow-400'
                  )}
                >
                  Admin
                </Link>
              <Button asChild className="px-6 py-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-auto text-sm">
                <Link href="#giving">Give</Link>
              </Button>
              {user && (
                 <Button variant="ghost" size="icon" onClick={handleSignOut} className={cn(isScrolled ? 'text-gray-800' : 'text-white hover:bg-white/10 hover:text-white')}>
                    <LogOut className="h-5 w-5" />
                </Button>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-2">
               {user && (
                 <Button variant="ghost" size="icon" onClick={handleSignOut} className={cn(isScrolled ? 'text-gray-800' : 'text-white hover:bg-white/10 hover:text-white')}>
                    <LogOut className="h-6 w-6" />
                </Button>
              )}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className={cn(isScrolled ? 'text-gray-800' : 'text-white hover:bg-white/10 hover:text-white')}>
                    <Menu className="h-8 w-8" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                  <SheetHeader>
                    <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
                    <SheetDescription className="sr-only">
                      Navigation links for the Mountain of Deliverance Church website.
                    </SheetDescription>
                  </SheetHeader>
                  <div className="text-2xl font-bold text-gray-900 mb-8 mt-4">
                      <Link href="#home" className="flex items-center space-x-2">
                      <FaCross className="text-yellow-600" />
                      <span>Dr Mark Keitany</span>
                      </Link>
                  </div>
                  <nav className="flex flex-col space-y-4">
                    {NAV_LINKS.map((link) => (
                       <SheetClose key={link.href} asChild>
                          <Link href={link.href} className="block px-4 py-3 text-lg text-gray-600 hover:bg-yellow-50 rounded-lg">
                              {link.label}
                          </Link>
                       </SheetClose>
                    ))}
                     <SheetClose asChild>
                        <Link href="/register" className="block px-4 py-3 text-lg text-gray-600 hover:bg-yellow-50 rounded-lg">
                          Register
                        </Link>
                    </SheetClose>
                    <SheetClose asChild>
                        <Link href="/admin" onClick={handleAdminClick} className="block px-4 py-3 text-lg text-gray-600 hover:bg-yellow-50 rounded-lg">
                          Admin
                        </Link>
                    </SheetClose>
                    <SheetClose asChild>
                       <Button asChild className="block w-full mt-4 bg-primary text-primary-foreground hover:bg-primary/90 text-center font-semibold rounded-lg py-3 text-lg">
                          <Link href="#giving">Give Online</Link>
                      </Button>
                    </SheetClose>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
