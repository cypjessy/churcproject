'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Church, 
  CalendarClock, 
  UserCheck, 
  Users, 
  Calendar,
  Clapperboard,
  LogOut,
  Home,
  Shield,
  ClipboardList,
  Briefcase,
  ChevronDown,
  Music,
  Trash2,
  BookOpen,
  ClipboardCheck,
  HeartHandshake,
  MessageSquare,
  HandCoins,
  Code,
  FileText,
  Contact,
} from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';

const allNavigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, role: ['superadmin'] },
  { 
    name: 'Departments', 
    icon: Briefcase,
    role: ['superadmin', 'leader'],
    children: [
        { name: 'Ushering', href: '/admin/ushering', id: 'ushering', icon: ClipboardList, badge: null, role: ['superadmin', 'leader'] },
        { name: 'Security', href: '/admin/security', id: 'security', icon: Shield, badge: null, role: ['superadmin', 'leader'] },
        { name: 'Choir', href: '/admin/choir', id: 'choir', icon: Music, badge: null, role: ['superadmin', 'leader'] },
        { name: 'Sanctuary Keepers', href: '/admin/sanctuary-keepers', id: 'sanctuary-keepers', icon: Trash2, badge: null, role: ['superadmin', 'leader'] },
        { name: 'Teens', href: '/admin/teens', id: 'teens', icon: Users, badge: null, role: ['superadmin', 'leader'] },
        { name: 'Youth', href: '/admin/youth', id: 'youth', icon: Users, badge: null, role: ['superadmin', 'leader'] },
        { name: 'Sunday School', href: '/admin/sunday-school', id: 'sunday-school', icon: BookOpen, badge: null, role: ['superadmin', 'leader'] },
        { name: 'Protocols', href: '/admin/protocols', id: 'protocols', icon: ClipboardCheck, badge: null, role: ['superadmin', 'leader'] },
    ]
  },
  { name: 'Members', href: '/admin/members', icon: Users, badge: null, role: ['superadmin'] },
  { name: 'Professions', href: '/admin/professions', icon: Briefcase, badge: null, role: ['superadmin'] },
  { name: 'Contacts', href: '/admin/messages', icon: Contact, badge: null, role: ['superadmin'] },
  { name: 'New Converts', href: '/admin/new-converts', icon: HeartHandshake, badge: 'unreadNewConverts' as const, role: ['superadmin'] },
  { name: 'Givings', href: '/admin/givings', icon: HandCoins, badge: null, role: ['superadmin'] },
  { name: 'Home Churches', href: '/admin/home-churches', icon: Home, badge: null, role: ['superadmin'] },
  { name: 'Appointments', href: '/admin/appointments', icon: CalendarClock, badge: 'pendingAppointments' as const, role: ['superadmin'] },
  { name: 'Planned Visits', href: '/admin/visits', icon: UserCheck, badge: 'unreadVisits' as const, role: ['superadmin'] },
  { name: 'Events', href: '/admin/events', icon: Calendar, badge: null, role: ['superadmin'] },
  { name: 'Sermons', href: '/admin/sermons', icon: Clapperboard, badge: null, role: ['superadmin'] },
  { name: 'Logins', href: '/admin/logins', icon: Shield, badge: null, role: ['superadmin'] },
  { name: 'Logs', href: '/admin/logs', icon: FileText, badge: null, role: ['superadmin'] },
  { name: 'Developer', href: '/admin/developer', icon: Code, badge: null, role: ['superadmin'] },
];

const NavLink = ({ item, isActive, onClick, isSidebarOpen }: { item: any, isActive: boolean, onClick: () => void, isSidebarOpen: boolean }) => {
  const badgeCount = item.badge && useAdmin().stats ? useAdmin().stats[item.badge] : 0;
  
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        'group flex items-center gap-x-3 rounded-lg p-3 text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-primary/10 text-primary shadow-[0_0_15px_rgba(124,58,237,0.5)]'
          : 'text-slate-300 hover:bg-white/5 hover:text-white'
      )}
    >
      <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className={cn("flex-1", !isSidebarOpen && "xl:hidden")}>{item.name}</span>
      {badgeCount > 0 && (
        <Badge 
          variant={isActive ? "default" : "secondary"}
          className={cn("bg-primary/80 text-white", !isSidebarOpen && "xl:hidden")}
        >
          {badgeCount}
        </Badge>
      )}
    </Link>
  );
};

export function AdminSidebar() {
  const pathname = usePathname();
  const { signOut, isSidebarOpen, setSidebarOpen, currentUserRole } = useAdmin();
  const [openCollapsibles, setOpenCollapsibles] = useState<Record<string, boolean>>({
    'Departments': pathname.startsWith('/admin/ushering') || pathname.startsWith('/admin/security') || pathname.startsWith('/admin/choir') || pathname.startsWith('/admin/sanctuary-keepers') || pathname.startsWith('/admin/teens') || pathname.startsWith('/admin/sunday-school') || pathname.startsWith('/admin/protocols') || pathname.startsWith('/admin/youth')
  });

  const navigation = useMemo(() => {
    if (!currentUserRole) return [];
    if (currentUserRole.role === 'superadmin') return allNavigation;

    if (currentUserRole.role === 'leader') {
        const leaderDepartmentChild = allNavigation
            .find(item => item.name === 'Departments')?.children
            ?.find(child => child.id === currentUserRole.department);

        if (leaderDepartmentChild) {
            return [leaderDepartmentChild];
        }
    }
    
    return [];
  }, [currentUserRole]);

  const handleLinkClick = () => {
    // Close sidebar on navigation in mobile view
    if (window.innerWidth < 1280) { // xl breakpoint
      setSidebarOpen(false);
    }
  };

  const handleBackToSite = async () => {
    await signOut();
  };
  
  const toggleCollapsible = (name: string) => {
    setOpenCollapsibles(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <aside className={cn(
        "group fixed inset-y-0 left-0 z-40 flex flex-col bg-background/80 backdrop-blur-lg border-r border-white/10 transition-all duration-300 ease-in-out",
        isSidebarOpen ? "w-64" : "w-20",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full xl:translate-x-0"
    )}
    onMouseEnter={() => window.innerWidth >= 1280 && setSidebarOpen(true)}
    onMouseLeave={() => window.innerWidth >= 1280 && setSidebarOpen(false)}
    >
      <div className="flex h-20 shrink-0 items-center gap-3 px-6">
          <Church className="h-7 w-7 text-primary shrink-0" />
          <h1 className={cn("text-2xl font-bold text-white whitespace-nowrap", !isSidebarOpen && "xl:hidden")}>
            MOD Church
          </h1>
      </div>
      
      <nav className="flex flex-1 flex-col px-4 py-4 overflow-hidden">
        <ScrollArea className="flex-1">
          <ul className="space-y-1">
              {navigation.map((item) => (
                  item && <li key={item.name}>
                      {item.children && currentUserRole?.role === 'superadmin' ? (
                          <Collapsible open={openCollapsibles[item.name]} onOpenChange={() => toggleCollapsible(item.name)}>
                              <CollapsibleTrigger className="w-full">
                                  <div
                                      className={cn(
                                          'group flex items-center gap-x-3 rounded-lg p-3 text-sm font-medium transition-all duration-200 w-full',
                                          openCollapsibles[item.name] ? 'text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                                      )}
                                  >
                                      <item.icon className="h-5 w-5 shrink-0" />
                                      <span className={cn("flex-1 text-left whitespace-nowrap", !isSidebarOpen && "xl:hidden")}>{item.name}</span>
                                      <ChevronDown className={cn("h-4 w-4 transition-transform", openCollapsibles[item.name] && "rotate-180", !isSidebarOpen && "xl:hidden")} />
                                  </div>
                              </CollapsibleTrigger>
                              <CollapsibleContent className={cn("pl-6 space-y-1 data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up overflow-hidden", !isSidebarOpen && "xl:hidden")}>
                                  {item.children.map(child => {
                                      const isChildActive = pathname.startsWith(child.href);
                                      return (
                                          <NavLink key={child.name} item={child} isActive={isChildActive} onClick={handleLinkClick} isSidebarOpen={isSidebarOpen} />
                                      );
                                  })}
                              </CollapsibleContent>
                          </Collapsible>
                      ) : (
                        (item.role?.includes(currentUserRole?.role || '') || !item.role) && <NavLink item={item} isActive={pathname === item.href} onClick={handleLinkClick} isSidebarOpen={isSidebarOpen} />
                      )}
                  </li>
              ))}
          </ul>
        </ScrollArea>
        <div className="mt-auto shrink-0 px-2 pt-4">
            <Button 
            variant="ghost" 
            className="w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-300"
            onClick={handleBackToSite}
            >
            <LogOut className="h-5 w-5 mr-3 shrink-0" />
            <span className={cn(!isSidebarOpen && "xl:hidden")}>Sign Out</span>
            </Button>
        </div>
      </nav>
    </aside>
  );
}
