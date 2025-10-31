
'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Home, User, MapPin, Phone, Users, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAdmin } from '@/contexts/admin-context';
import type { HomeChurch } from '@/contexts/admin-context';

interface HomeChurchesListProps {
  data: HomeChurch[];
  onEdit: (church: HomeChurch) => void;
  onDelete: (churchId: string) => void;
}

const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'kid': return 'default';
      case 'youth': return 'secondary';
      case 'parent': return 'outline';
      default: return 'secondary';
    }
};

const MiniStatCard = ({ title, value, icon: Icon }: { title: string, value: number, icon: React.ElementType }) => (
    <div className="bg-accent p-3 rounded-lg flex items-center gap-3">
        <div className="bg-background/50 p-2 rounded-md">
            <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
        <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-lg font-bold text-foreground">{value}</p>
        </div>
    </div>
)

const HomeChurchCard = ({ homeChurch, members, isOpen, onEdit, onDelete }: { homeChurch: HomeChurch, members: any[], isOpen: boolean, onEdit: (church: HomeChurch) => void, onDelete: (churchId: string) => void }) => {
    
    const stats = useMemo(() => {
        const men = members.filter((m: any) => m.gender === 'male').length;
        const women = members.filter((m: any) => m.gender === 'female').length;
        const youthAndKids = members.filter((m: any) => m.category === 'youth' || m.category === 'kid').length;
        return { men, women, youthAndKids };
    }, [members]);

    return (
        <Card className="mb-4 bg-card border-border overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-xl">
             <div className="flex justify-between items-center p-4">
                <CollapsibleTrigger asChild>
                    <div className="flex items-center gap-4 cursor-pointer flex-grow">
                         <div className="p-3 bg-accent rounded-full">
                            <Home className="h-5 w-5 text-muted-foreground" />
                         </div>
                         <div>
                            <h4 className="font-bold text-foreground text-lg">{homeChurch.groupName}</h4>
                            <p className="text-sm text-muted-foreground">{members.length || 0} Members</p>
                         </div>
                    </div>
                </CollapsibleTrigger>
                <div className="flex items-center gap-2">
                    <div className="hidden md:flex items-center gap-2 text-sm text-foreground">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>Leader: {homeChurch.leaderName}</span>
                    </div>
                    <div className="hidden lg:flex items-center gap-2 text-sm text-foreground">
                         <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{homeChurch.location}</span>
                    </div>
                    
                    <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onSelect={() => onEdit(homeChurch)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Group
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                           <AlertDialogTrigger asChild>
                              <DropdownMenuItem className="text-destructive focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Group
                              </DropdownMenuItem>
                           </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Delete {homeChurch.groupName}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                  This action cannot be undone and will permanently delete this home church group. Any members will be marked as unassigned.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => onDelete(homeChurch.id)} className="bg-destructive hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <CollapsibleTrigger asChild>
                         <Button variant="ghost" size="icon" className="transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}}>
                            <ChevronDown className="h-5 w-5" />
                        </Button>
                    </CollapsibleTrigger>
                </div>
            </div>
            <CollapsibleContent className="overflow-hidden transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                 <div className="border-t border-border bg-background/50 p-4">
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <MiniStatCard title="Men" value={stats.men} icon={User} />
                        <MiniStatCard title="Women" value={stats.women} icon={User} />
                        <MiniStatCard title="Youth & Kids" value={stats.youthAndKids} icon={Users} />
                    </div>

                    <h4 className="font-medium text-foreground mb-3 text-md border-t border-border pt-4">Member List</h4>
                    <div className="space-y-2">
                        {members && members.length > 0 ? (
                            members.map((member: any, index: number) => (
                                <div key={index} className="flex flex-col sm:flex-row justify-between sm:items-center p-3 rounded-lg hover:bg-accent">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                            member.gender === 'male'
                                                ? 'bg-blue-500/20 text-blue-400'
                                                : 'bg-pink-500/20 text-pink-400'
                                        }`}>
                                            <User className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-foreground">{member.name}</p>
                                            <p className="text-xs text-muted-foreground sm:hidden">{member.phone}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 mt-2 sm:mt-0">
                                        <p className="hidden sm:flex items-center gap-2 text-sm text-foreground">
                                            <Phone className="h-4 w-4 text-muted-foreground" />
                                            {member.phone}
                                        </p>
                                        <Badge variant={getCategoryVariant(member.category)} className="capitalize">
                                            {member.category}
                                        </Badge>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-muted-foreground py-4">This group has no members yet.</p>
                        )}
                    </div>
                 </div>
            </CollapsibleContent>
        </Card>
    )
}


export function HomeChurchesTable({ data, onEdit, onDelete }: HomeChurchesListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { members } = useAdmin();

  const handleToggle = (id: string) => {
    setOpenId(prevId => (prevId === id ? null : id));
  };
  
  const getMembersForChurch = (churchId: string) => {
    return members.filter(m => m.department === `homechurch:${churchId}`);
  }

  return (
    <div>
        {data.length === 0 ? (
            <Card>
                 <CardContent>
                    <div className="h-24 text-center flex items-center justify-center text-muted-foreground">
                        No home churches found.
                    </div>
                </CardContent>
            </Card>
        ) : (
            data.map((homeChurch) => (
                <Collapsible key={homeChurch.id} open={openId === homeChurch.id} onOpenChange={() => handleToggle(homeChurch.id)}>
                    <HomeChurchCard
                        homeChurch={homeChurch}
                        members={getMembersForChurch(homeChurch.id)}
                        isOpen={openId === homeChurch.id}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                </Collapsible>
            ))
        )}
    </div>
  );
}
