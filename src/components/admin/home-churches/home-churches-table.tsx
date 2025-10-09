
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
} from "@/components/ui/alert-dialog"

interface HomeChurch {
  id: string;
  groupName: string;
  leaderName: string;
  location: string;
  members: { name: string; phone: string; gender: string; category: string; }[];
}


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
    <div className="bg-slate-700/50 p-3 rounded-lg flex items-center gap-3">
        <div className="bg-slate-600/70 p-2 rounded-md">
            <Icon className="h-5 w-5 text-slate-300" />
        </div>
        <div>
            <p className="text-xs text-slate-400">{title}</p>
            <p className="text-lg font-bold text-white">{value}</p>
        </div>
    </div>
)

const HomeChurchCard = ({ homeChurch, isOpen, onEdit, onDelete }: { homeChurch: HomeChurch, isOpen: boolean, onEdit: (church: HomeChurch) => void, onDelete: (churchId: string) => void }) => {
    
    const stats = useMemo(() => {
        const members = homeChurch.members || [];
        const men = members.filter((m: any) => m.gender === 'male').length;
        const women = members.filter((m: any) => m.gender === 'female').length;
        const youthAndKids = members.filter((m: any) => m.category === 'youth' || m.category === 'kid').length;
        return { men, women, youthAndKids };
    }, [homeChurch.members]);

    return (
        <Card className="mb-4 bg-slate-800/50 border-white/10 overflow-hidden transition-shadow hover:shadow-lg">
             <div className="flex justify-between items-center p-4">
                <CollapsibleTrigger asChild>
                    <div className="flex items-center gap-4 cursor-pointer flex-grow">
                         <div className="p-3 bg-slate-700/50 rounded-full">
                            <Home className="h-5 w-5 text-slate-300" />
                         </div>
                         <div>
                            <h4 className="font-bold text-white text-lg">{homeChurch.groupName}</h4>
                            <p className="text-sm text-slate-400">{homeChurch.members?.length || 0} Members</p>
                         </div>
                    </div>
                </CollapsibleTrigger>
                <div className="flex items-center gap-2">
                    <div className="hidden md:flex items-center gap-2 text-sm text-slate-300">
                        <User className="h-4 w-4 text-slate-400" />
                        <span>Leader: {homeChurch.leaderName}</span>
                    </div>
                    <div className="hidden lg:flex items-center gap-2 text-sm text-slate-300">
                         <MapPin className="h-4 w-4 text-slate-400" />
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
                              <DropdownMenuItem className="text-red-500 focus:text-red-600">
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
                                  This action cannot be undone and will permanently delete this home church group.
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
                 <div className="border-t border-white/10 bg-black/20 p-4">
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <MiniStatCard title="Men" value={stats.men} icon={User} />
                        <MiniStatCard title="Women" value={stats.women} icon={User} />
                        <MiniStatCard title="Youth & Kids" value={stats.youthAndKids} icon={Users} />
                    </div>

                    <h4 className="font-medium text-white mb-3 text-md border-t border-slate-700 pt-4">Member List</h4>
                    <div className="space-y-2">
                        {homeChurch.members && homeChurch.members.length > 0 ? (
                            homeChurch.members.map((member: any, index: number) => (
                                <div key={index} className="flex flex-col sm:flex-row justify-between sm:items-center p-3 rounded-lg hover:bg-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                            member.gender === 'male'
                                                ? 'bg-blue-100/10 text-blue-300'
                                                : 'bg-pink-100/10 text-pink-300'
                                        }`}>
                                            <User className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-white">{member.name}</p>
                                            <p className="text-xs text-slate-400 sm:hidden">{member.phone}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 mt-2 sm:mt-0">
                                        <p className="hidden sm:flex items-center gap-2 text-sm text-slate-300">
                                            <Phone className="h-4 w-4 text-slate-400" />
                                            {member.phone}
                                        </p>
                                        <Badge variant={getCategoryVariant(member.category)} className={cn("capitalize", member.category === 'parent' && 'bg-purple-200/20 text-purple-300')}>
                                            {member.category}
                                        </Badge>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-slate-400 py-4">This group has no members listed.</p>
                        )}
                    </div>
                 </div>
            </CollapsibleContent>
        </Card>
    )
}


export function HomeChurchesTable({ data, onEdit, onDelete }: HomeChurchesListProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    setOpenId(prevId => (prevId === id ? null : id));
  };

  return (
    <div>
        {data.length === 0 ? (
            <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                 <CardContent>
                    <div className="h-24 text-center flex items-center justify-center">
                        No home churches found.
                    </div>
                </CardContent>
            </Card>
        ) : (
            data.map((homeChurch) => (
                <Collapsible key={homeChurch.id} open={openId === homeChurch.id} onOpenChange={() => handleToggle(homeChurch.id)}>
                    <HomeChurchCard
                        homeChurch={homeChurch}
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
