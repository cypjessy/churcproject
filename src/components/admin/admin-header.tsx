'use client';

import React from 'react';
import { Bell, Search, Menu } from 'lucide-react';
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
  const { user, stats, signOut, isUserLoading, toggleSidebar } = useAdmin();
  const totalNotifications = (stats.pendingAppointments || 0) + (stats.unreadVisits || 0);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between bg-card border-b border-border px-4 sm:px-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar}>
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle Sidebar</span>
        </Button>
        <h1 className="text-xl font-semibold text-foreground hidden sm:block">
           Welcome back, {user?.displayName?.split(' ')[0] || 'Admin'}
        </h1>
      </div>
      
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Search..."
                className="pl-10 w-48 lg:w-64 bg-background border-border"
            />
        </div>

        <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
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
                    src={user?.photoURL ?? `https://via.placeholder.com/40/7c3aed/fafafa?text=${user?.email?.[0].toUpperCase() ?? 'A'}`}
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
                <p className="text-sm font-medium leading-none text-foreground">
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
            <DropdownMenuItem onClick={signOut} className="text-red-500 focus:text-red-400">
              Sign Out
            </DropdownMenuItem>
        </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
