
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const NAV_LINKS = [
    { href: '#about', label: 'About Us' },
    { href: '#events', label: 'Events' },
    { href: '#sermons', label: 'Sermons' },
    { href: '#contact', label: 'Visit Us' },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-md fixed w-full z-10 top-0">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="#home" className="text-2xl font-bold text-indigo-600">
          Grace Fellowship Chapel
        </Link>
        <nav className="hidden md:flex space-x-8 items-center">
          {NAV_LINKS.map(link => (
            <Link key={link.href} href={link.href} className="text-gray-600 hover:text-indigo-600 transition duration-300">
              {link.label}
            </Link>
          ))}
          <Button asChild>
            <Link href="#giving">Give</Link>
          </Button>
        </nav>
        <div className="md:hidden">
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu className="w-6 h-6" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="right">
                    <nav className="flex flex-col space-y-4 mt-8">
                        {NAV_LINKS.map(link => (
                            <Link key={link.href} href={link.href} className="py-2 text-gray-600 hover:text-indigo-600" onClick={closeMenu}>
                            {link.label}
                            </Link>
                        ))}
                         <Button asChild className="w-full">
                            <Link href="#giving" onClick={closeMenu}>Give</Link>
                        </Button>
                    </nav>
                </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  );
}
