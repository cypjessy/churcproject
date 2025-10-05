'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { NAV_LINKS } from '@/lib/placeholder-data';
import { cn } from '@/lib/utils';
import type { NavLink } from '@/lib/types';
import { useUser } from '@/firebase';

const ChurchIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 7.35a8.6 8.6 0 0 0-12 0" />
    <path d="M12 20.65V18" />
    <path d="M12 18a4.3 4.3 0 0 0 4.3-4.3A4.3 4.3 0 0 0 12 9.4a4.3 4.3 0 0 0-4.3 4.3A4.3 4.3 0 0 0 12 18Z" />
    <path d="M12 3.35v2" />
    <path d="m3.35 12h2" />
    <path d="m18.65 12h2" />
  </svg>
);

const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
);

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const pathname = usePathname();
  const { user } = useUser();

  const closeMenu = () => setIsMenuOpen(false);

  const isHomePage = pathname === '/';
  const isAdminPage = pathname.startsWith('/admin');

  if (isAdminPage) {
    return null; // Don't render the header on admin pages
  }

  return (
    <header
      className={cn(
        'w-full z-50',
        isHomePage
          ? 'absolute top-0 text-white'
          : 'sticky top-0 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2 group">
            <ChurchIcon
              className={cn(
                'h-6 w-6 transition-transform duration-300 ease-in-out group-hover:rotate-12',
                isHomePage ? 'text-white' : 'text-primary'
              )}
            />
            <span className="font-bold font-headline sm:inline-block">MOUNTAIN OF DELIVERANCE</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {NAV_LINKS.map((link: NavLink) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'transition-colors hover:text-accent-foreground',
                  isHomePage
                    ? pathname === link.href
                      ? 'text-white'
                      : 'text-white/70 hover:text-white'
                    : pathname === link.href
                    ? 'text-foreground'
                    : 'text-foreground/60'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {user && (
             <Button asChild className="hidden md:inline-flex" variant={'outline'}>
                <Link href="/admin">Admin</Link>
              </Button>
          )}
          <Button asChild className="hidden md:inline-flex" variant={isHomePage ? 'secondary' : 'default'}>
            <Link href="/give">Give Online</Link>
          </Button>
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" className="md:hidden" aria-label="Toggle Menu">
                <MenuIcon className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Mobile Menu</SheetTitle>
                  <SheetDescription>
                    Navigation links for MOUNTAIN OF DELIVERANCE
                  </SheetDescription>
                </SheetHeader>
              <Link href="/" className="flex items-center space-x-2 mb-6 group" onClick={closeMenu}>
                <ChurchIcon className="h-6 w-6 text-primary transition-transform duration-300 ease-in-out group-hover:rotate-12" />
                <span className="font-bold font-headline">MOUNTAIN OF DELIVERANCE</span>
              </Link>
              <div className="flex flex-col space-y-3">
                {NAV_LINKS.map((link: NavLink) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={cn(
                      'transition-colors hover:text-accent-foreground px-4 py-2 rounded-l-md',
                      pathname === link.href ? 'text-foreground bg-muted' : 'text-foreground/60'
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                 {user && (
                    <Link
                        href="/admin"
                        onClick={closeMenu}
                        className={cn(
                        'transition-colors hover:text-accent-foreground px-4 py-2 rounded-l-md',
                        pathname === '/admin' ? 'text-foreground bg-muted' : 'text-foreground/60'
                        )}
                    >
                        Admin
                    </Link>
                )}
              </div>
              <div className="mt-8 px-4">
                <Button asChild className="w-full">
                  <Link href="/give" onClick={closeMenu}>
                    Give Online
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
