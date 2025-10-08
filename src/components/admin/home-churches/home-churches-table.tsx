
'use client';

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Home, User, Users, MapPin, Phone } from 'lucide-react';
import type { DocumentData } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface HomeChurchesListProps {
  data: DocumentData[];
}

const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'kid': return 'default';
      case 'youth': return 'secondary';
      case 'parent': return 'outline';
      default: return 'secondary';
    }
};

const HomeChurchCard = ({ homeChurch, isOpen, onOpenChange }: { homeChurch: DocumentData, isOpen: boolean, onOpenChange: () => void }) => {
    return (
        <Card className="mb-4 bg-slate-800/50 border-white/10 overflow-hidden">
             <CollapsibleTrigger asChild>
                <div 
                    className="flex justify-between items-center p-4 cursor-pointer hover:bg-white/10"
                    onClick={onOpenChange}
                >
                    <div className="flex items-center gap-4">
                         <div className="p-3 bg-slate-700/50 rounded-full">
                            <Home className="h-5 w-5 text-slate-300" />
                         </div>
                         <div>
                            <h4 className="font-bold text-white text-lg">{homeChurch.groupName}</h4>
                            <p className="text-sm text-slate-400">{homeChurch.members?.length || 0} Members</p>
                         </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-2 text-sm text-slate-300">
                            <User className="h-4 w-4 text-slate-400" />
                            <span>Leader: {homeChurch.leaderName}</span>
                        </div>
                        <div className="hidden lg:flex items-center gap-2 text-sm text-slate-300">
                             <MapPin className="h-4 w-4 text-slate-400" />
                            <span>{homeChurch.location}</span>
                        </div>
                        <Button variant="ghost" size="icon" className="transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}}>
                            <ChevronDown className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
                 <div className="border-t border-white/10 bg-black/20 p-4">
                    <h4 className="font-medium text-white mb-3 text-md">Members</h4>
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


export function HomeChurchesTable({ data }: HomeChurchesListProps) {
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
                        onOpenChange={() => handleToggle(homeChurch.id)}
                    />
                </Collapsible>
            ))
        )}
    </div>
  );
}
