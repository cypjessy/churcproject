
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
  const totalNotifications = (stats.pendingAppointments || 0) + (stats.unreadVisits || 0);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-x-6 border-b border-border bg-background/80 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="-m-2.5 p-2.5 text-foreground/70 lg:hidden"
        onClick={toggleSidebar}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </Button>

      {/* Separator */}
      <div className="h-6 w-px bg-border lg:hidden" aria-hidden="true" />
      
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-end items-center">
        <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Search..."
                className="pl-10 w-64 bg-secondary"
            />
        </div>

        <div className="flex items-center gap-x-4 lg:gap-x-6">
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative text-foreground/70 hover:text-foreground">
                <Bell className="h-5 w-5" />
                {totalNotifications > 0 && (
                    <Badge 
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                    {totalNotifications}
                    </Badge>
                )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {(stats.pendingAppointments || 0) > 0 && (
                <DropdownMenuItem>
                    <div className="flex items-center space-x-3 w-full">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>{stats.pendingAppointments} pending appointment(s)</span>
                    </div>
                </DropdownMenuItem>
                )}
                {(stats.unreadVisits || 0) > 0 && (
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
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                {isUserLoading ? (
                    <Skeleton className="h-9 w-9 rounded-full" />
                ) : (
                    <Avatar className="h-9 w-9">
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
