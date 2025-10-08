'use client';

import React from 'react';
import { Menu, Bell, Search, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import { useAdmin } from '@/contexts/admin-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '../ui/skeleton';

export function AdminHeader() {
  const { toggleSidebar, user, stats, signOut, isUserLoading } = useAdmin();
  const totalNotifications = stats.unreadChats + stats.pendingAppointments + stats.unreadVisits;
  const totalPriorityItems = stats.importantAppointments + stats.importantChats;

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-x-6 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg px-4 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="-m-2.5 p-2.5 text-slate-700 dark:text-slate-300 lg:hidden"
        onClick={toggleSidebar}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </Button>

      {/* Separator */}
      <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 lg:hidden" aria-hidden="true" />
      
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-end items-center">
        <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
                placeholder="Search..."
                className="pl-10 w-64 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600"
            />
        </div>

        <div className="flex items-center gap-x-4 lg:gap-x-6">
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {totalNotifications > 0 && (
                    <Badge 
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-red-500 text-white"
                    >
                    {totalNotifications}
                    </Badge>
                )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {totalPriorityItems > 0 && (
                  <DropdownMenuItem>
                    <div className="flex items-center space-x-3 w-full text-yellow-400">
                    <Star className="h-4 w-4 text-yellow-400" />
                    <span>{totalPriorityItems} priority item(s) need review</span>
                    </div>
                  </DropdownMenuItem>
                )}
                {stats.unreadChats > 0 && (
                <DropdownMenuItem>
                    <div className="flex items-center space-x-3 w-full">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>{stats.unreadChats} unread chat(s)</span>
                    </div>
                </DropdownMenuItem>
                )}
                {stats.pendingAppointments > 0 && (
                <DropdownMenuItem>
                    <div className="flex items-center space-x-3 w-full">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>{stats.pendingAppointments} pending appointment(s)</span>
                    </div>
                </DropdownMenuItem>
                )}
                {stats.unreadVisits > 0 && (
                <DropdownMenuItem>
                    <div className="flex items-center space-x-3 w-full">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{stats.unreadVisits} planned visit(s)</span>
                    </div>
                </DropdownMenuItem>
                )}
                {totalNotifications === 0 && (
                <DropdownMenuItem disabled>
                    No new notifications
                </DropdownMenuItem>
                )}
            </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                {isUserLoading ? (
                    <Skeleton className="h-8 w-8 rounded-full" />
                ) : (
                    <Avatar className="h-8 w-8">
                        <AvatarImage
                        src={user?.photoURL ?? ''}
                        alt={user?.displayName ?? 'User'}
                        />
                        <AvatarFallback>
                        {user?.email?.[0].toUpperCase() ?? 'A'}
                        </AvatarFallback>
                    </Avatar>
                )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                    {user?.displayName ?? 'Admin User'}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                    {user?.email ?? ''}
                    </p>
                </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}>
                Sign Out
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
