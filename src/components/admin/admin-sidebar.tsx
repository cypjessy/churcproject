'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminContext } from '@/contexts/admin-context';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { 
  Church, 
  ChevronDown, 
  LayoutDashboard,
  Megaphone,
  Calendar,
  Video,
  Users,
  MessageCircle,
  Handshake,
  HandCoins,
  Home,
  UserPlus
} from 'lucide-react';

const mainNav = [
    {
      title: 'Dashboard',
      href: '/admin',
      icon: LayoutDashboard,
    },
];

const navSections = [
  {
    title: 'Community',
    icon: Users,
    links: [
      { title: 'Members', href: '/admin/members', icon: Users },
      { title: 'Home Churches', href: '/admin/home-churches', icon: Home },
      { title: 'New Registrations', href: '/admin/registrations', icon: UserPlus },
    ],
  },
  {
    title: 'Engagement',
    icon: Handshake,
    links: [
      { title: 'Appointments', href: '/admin/appointments', icon: Handshake },
      { title: 'Chats', href: '/admin/chats', icon: MessageCircle },
      { title: 'New Visits', href: '/admin/visits', icon: Handshake },
    ],
  },
  {
    title: 'Content',
    icon: Megaphone,
    links: [
      { title: 'Events', href: '/admin/events', icon: Calendar },
      { title: 'Sermons', href: '/admin/sermons', icon: Video },
    ],
  },
  {
    title: 'Finance',
    icon: HandCoins,
    links: [
        { title: 'Giving', href: '/admin/giving', icon: HandCoins },
    ]
  }
];

export function AdminSidebar() {
  const { isSidebarOpen, setSidebarOpen } = useAdminContext();
  const pathname = usePathname();

  const handleLinkClick = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const renderLink = (link: any, isTooltip: boolean = false) => {
    const isActive = pathname === link.href;
    const LinkIcon = link.icon;

    if (isTooltip) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <Link href={link.href} onClick={handleLinkClick}>
              <Button
                variant={isActive ? 'secondary' : 'ghost'}
                size="icon"
                className="w-full justify-start"
              >
                <LinkIcon className="h-5 w-5" />
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">{link.title}</TooltipContent>
        </Tooltip>
      );
    }

    return (
      <Link href={link.href} onClick={handleLinkClick}>
        <Button
          variant={isActive ? 'secondary' : 'ghost'}
          className="w-full justify-start"
        >
          <LinkIcon className="mr-2 h-4 w-4" />
          {link.title}
        </Button>
      </Link>
    );
  };
  
  const content = (
    <div className="flex h-full flex-col">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold text-white">
                <Church className="h-6 w-6" />
                <span>Sanctuary Online</span>
            </Link>
        </div>
        <nav className="flex-1 space-y-2 p-2 overflow-y-auto">
            <TooltipProvider>
                {mainNav.map(link => (
                    isSidebarOpen ? renderLink(link) : renderLink(link, true)
                ))}

                {navSections.map(section => (
                    <Collapsible key={section.title} defaultOpen={section.links.some(l => pathname.startsWith(l.href))}>
                        {isSidebarOpen ? (
                        <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">
                            <span className="flex items-center"><section.icon className="mr-2 h-4 w-4" /> {section.title}</span>
                            <ChevronDown className="h-4 w-4" />
                        </CollapsibleTrigger>
                        ) : (
                        <Tooltip>
                            <TooltipTrigger className="my-2 w-full flex justify-center">
                                <section.icon className="h-5 w-5" />
                            </TooltipTrigger>
                            <TooltipContent side="right">{section.title}</TooltipContent>
                        </Tooltip>
                        )}
                        <CollapsibleContent className={cn("space-y-1", !isSidebarOpen && "hidden")}>
                        {section.links.map(link => (
                            <div key={link.href} className="pl-4">
                                {renderLink(link)}
                            </div>
                        ))}
                        </CollapsibleContent>
                    </Collapsible>
                ))}
            </TooltipProvider>
        </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:flex-col lg:border-r',
          'bg-background text-white transition-all duration-300 ease-in-out',
          isSidebarOpen ? 'lg:w-64' : 'lg:w-20'
        )}
      >
        {content}
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isSidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="lg:hidden p-0 w-64 border-r-0">
          {content}
        </SheetContent>
      </Sheet>
    </>
  );
}
