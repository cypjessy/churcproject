
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { LogOut, ChevronDown, Church, Briefcase } from 'lucide-react';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAdmin } from '@/contexts/admin-context';
import { usePathname } from 'next/navigation';
import { allNavigation } from '@/lib/admin-navigation';
import { AnimatedHamburgerIcon } from './AnimatedHamburgerIcon';

const NavLink = ({ item, isActive, onClick }: { item: any, isActive: boolean, onClick: () => void }) => {
  const { stats } = useAdmin();
  const badgeCount = item.badge && stats ? stats[item.badge as keyof typeof stats] : 0;
  
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        'group flex items-center gap-x-3 rounded-lg p-3 text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-slate-300 hover:bg-white/5 hover:text-white'
      )}
    >
      <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="flex-1">{item.name}</span>
      {badgeCount > 0 && (
        <Badge 
          variant={isActive ? "default" : "secondary"}
          className="bg-primary/80 text-white"
        >
          {badgeCount}
        </Badge>
      )}
    </Link>
  );
};

interface SidebarDrawerButtonProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SidebarDrawerButton({ isOpen, onOpenChange }: SidebarDrawerButtonProps) {
  const pathname = usePathname();
  const { signOut, currentUserRole } = useAdmin();
  
  const [openCollapsibles, setOpenCollapsibles] = React.useState<Record<string, boolean>>({
    'Departments': allNavigation.find(item => item.name === 'Departments')?.children?.some(child => pathname.startsWith(child.href)) || false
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

  const handleLinkClick = () => onOpenChange(false);

  const toggleCollapsible = (name: string) => {
    setOpenCollapsibles(prev => ({ ...prev, [name]: !prev[name] }));
  };
  
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="fixed bottom-4 left-4 z-50 h-14 w-14 rounded-full bg-gradient-to-br from-primary to-primary/80 shadow-2xl shadow-primary/40 transition-transform hover:scale-110">
          <AnimatedHamburgerIcon open={isOpen} color="white" />
          <span className="sr-only">Open Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0 border-r bg-background/80 backdrop-blur-lg flex flex-col">
        <SheetHeader className="h-20 shrink-0 flex flex-row items-center gap-3 px-6 border-b border-border">
          <Church className="h-7 w-7 text-primary shrink-0" />
          <SheetTitle className="text-2xl font-bold text-white whitespace-nowrap">
            MOD Church
          </SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="flex-1 px-4 py-4">
          <ul className="space-y-1">
              {navigation.map((item) => (
                  item && <li key={item.name}>
                      {item.children && currentUserRole?.role === 'superadmin' ? (
                          <Collapsible open={openCollapsibles[item.name]} onOpenChange={() => toggleCollapsible(item.name)}>
                              <CollapsibleTrigger className="w-full">
                                  <div className='group flex items-center gap-x-3 rounded-lg p-3 text-sm font-medium transition-all duration-200 w-full text-slate-300 hover:bg-white/5 hover:text-white'>
                                      <Briefcase className="h-5 w-5 shrink-0" />
                                      <span className="flex-1 text-left whitespace-nowrap">{item.name}</span>
                                      <ChevronDown className={cn("h-4 w-4 transition-transform", openCollapsibles[item.name] && "rotate-180")} />
                                  </div>
                              </CollapsibleTrigger>
                              <CollapsibleContent className="pl-6 space-y-1 data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up overflow-hidden">
                                  {item.children.map(child => (
                                      <NavLink key={child.name} item={child} isActive={pathname.startsWith(child.href)} onClick={handleLinkClick} />
                                  ))}
                              </CollapsibleContent>
                          </Collapsible>
                      ) : (
                        (item.role?.includes(currentUserRole?.role || '') || !item.role) && <NavLink item={item} isActive={pathname === item.href} onClick={handleLinkClick} />
                      )}
                  </li>
              ))}
          </ul>
        </ScrollArea>
        
        <div className="mt-auto shrink-0 p-4 border-t border-border">
            <Button 
            variant="ghost" 
            className="w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-300"
            onClick={signOut}
            >
            <LogOut className="h-5 w-5 mr-3 shrink-0" />
            <span>Sign Out</span>
            </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
