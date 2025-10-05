
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NAV_LINKS } from '@/lib/placeholder-data';
import { FaCross } from 'react-icons/fa';
import { Menu, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';

export function Header() {
  return (
    <header className="bg-white shadow-md fixed w-full top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-gray-900">
            <Link href="#home" className="flex items-center space-x-2">
              <FaCross className="text-yellow-600" />
              <span>Grace & Glory</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <nav className="hidden md:flex space-x-8 text-lg items-center">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-gray-600 hover:text-yellow-600 transition">
                {link.label}
              </Link>
            ))}
            <Button asChild className="px-6 py-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-auto">
              <Link href="#giving">Give</Link>
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-8 w-8" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col space-y-4 mt-8">
                  {NAV_LINKS.map((link) => (
                     <SheetClose key={link.href} asChild>
                        <Link href={link.href} className="block px-4 py-3 text-gray-600 hover:bg-yellow-50">
                            {link.label}
                        </Link>
                     </SheetClose>
                  ))}
                  <SheetClose asChild>
                     <Button asChild className="block w-full mt-4 bg-primary text-primary-foreground hover:bg-primary/90 text-center font-semibold rounded-lg">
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
  );
}
