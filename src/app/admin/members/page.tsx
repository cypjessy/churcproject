'use client';

import React, { useState, useMemo } from 'react';
import { MembersTable } from '@/components/admin/members/members-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Download, 
  Upload, 
  Users, 
  Search,
  Filter,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  User,
  Users as UsersIcon,
  Baby,
  Home
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DocumentData } from 'firebase/firestore';

type Member = DocumentData;

type Family = {
  id: string;
  name: string;
  headOfHousehold: string;
  members: Member[];
  address?: string;
  phone?: string;
};

type TabType = 'all' | 'men' | 'women' | 'youth' | 'kids' | 'families';

export default function MembersPage() {
  const { members, isLoading, error, refetchMembers } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [expandedFamilies, setExpandedFamilies] = useState<Set<string>>(new Set());

  // Categorize members
  const { men, women, youth, kids, families } = useMemo(() => {
    if (!members) return { men: [], women: [], youth: [], kids: [], families: [] };
    
    const men = members.filter(member => member.gender === 'male' && (!member.age || (member.age >= 18 && member.age <= 59)));
    const women = members.filter(member => member.gender === 'female' && (!member.age || (member.age >= 18 && member.age <= 59)));
    const youth = members.filter(member => member.age >= 13 && member.age <= 17);
    const kids = members.filter(member => member.age <= 12);
    
    const familyMap = new Map<string, Family>();
    
    // First, create families for members who have a familyId
    members.forEach(member => {
      if (member.familyId) {
        if (!familyMap.has(member.familyId)) {
          familyMap.set(member.familyId, {
            id: member.familyId,
            name: `The ${member.name.split(' ').pop()} Family`, // Placeholder name
            headOfHousehold: 'Unknown',
            members: [],
          });
        }
        familyMap.get(member.familyId)!.members.push(member);
      }
    });

    // Now, create families for single members (no familyId)
    members.forEach(member => {
        if (!member.familyId) {
            const individualFamilyId = `individual_${member.id}`;
            familyMap.set(individualFamilyId, {
                id: individualFamilyId,
                name: `${member.name}'s Household`,
                headOfHousehold: member.name,
                members: [member],
                phone: member.phone,
            });
        }
    });


    // Finalize head of household and family name
    familyMap.forEach(family => {
      const head = family.members.find(m => m.familyRole === 'head');
      if (head) {
        family.headOfHousehold = head.name;
        family.name = `The ${head.name.split(' ').pop()} Family`;
        family.phone = head.phone;
      } else if (family.members.length > 0) {
        // If no official head, assign the first member
        family.headOfHousehold = family.members[0].name;
        family.phone = family.members[0].phone;
        // Keep placeholder name if it's a multi-person family without a designated head
        if(family.members.length > 1) {
            family.name = `The ${family.members[0].name.split(' ').pop()} Household`;
        }
      }
    });
    
    const families = Array.from(familyMap.values());
    
    return { men, women, youth, kids, families };
  }, [members]);

  // Get members for active tab
  const getTabMembers = (tab: TabType): Member[] => {
    switch (tab) {
      case 'men': return men;
      case 'women': return women;
      case 'youth': return youth;
      case 'kids': return kids;
      case 'all': return members;
      default: return [];
    }
  };

  const filteredMembers = useMemo(() => {
    if (activeTab === 'families') return []; // Families have a separate filter logic
    
    const tabMembers = getTabMembers(activeTab);
    return tabMembers.filter(member => {
      const matchesSearch = 
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.phone?.includes(searchTerm);
      const matchesStatus = 
        statusFilter === 'all' || 
        (statusFilter === 'active' && member.isActive) ||
        (statusFilter === 'inactive' && !member.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [members, activeTab, searchTerm, statusFilter]);

  const filteredFamilies = useMemo(() => {
    if (activeTab !== 'families') return [];
    return families.filter(family => 
      family.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      family.headOfHousehold.toLowerCase().includes(searchTerm.toLowerCase()) ||
      family.members.some(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [families, searchTerm, activeTab]);

  const stats = useMemo(() => ({
    total: members?.length || 0,
    active: members?.filter(m => m.isActive).length || 0,
    inactive: members?.filter(m => !m.isActive).length || 0,
    newThisMonth: members?.filter(m => m.createdAt && new Date(m.createdAt.toDate()).getMonth() === new Date().getMonth()).length || 0,
    men: men.length,
    women: women.length,
    youth: youth.length,
    kids: kids.length,
    families: families.length
  }), [members, men, women, youth, kids, families]);

  const handleExportMembers = () => console.log('Exporting members...');
  const handleImportMembers = () => console.log('Importing members...');
  const handleAddMember = () => console.log('Adding new member...');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchMembers?.();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  const toggleFamilyExpansion = (familyId: string) => {
    setExpandedFamilies(prev => {
      const newSet = new Set(prev);
      newSet.has(familyId) ? newSet.delete(familyId) : newSet.add(familyId);
      return newSet;
    });
  };

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-800 to-purple-600 dark:from-purple-400 dark:to-purple-300 bg-clip-text text-transparent">Church Members</h1>
        <Card className="border-red-200 dark:border-red-800 bg-red-500/10 backdrop-blur-lg">
          <CardContent className="pt-6 text-center">
            <Users className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-red-200">Failed to Load Members</h3>
            <p className="text-red-300 mb-4">{error.message || 'An error occurred'}</p>
            <Button onClick={handleRefresh} variant="outline"><RefreshCw className="h-4 w-4 mr-2" />Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statCards = [
    { label: 'Total', value: stats.total, icon: Users, color: 'purple' },
    { label: 'Men', value: stats.men, icon: User, color: 'blue' },
    { label: 'Women', value: stats.women, icon: User, color: 'pink' },
    { label: 'Youth', value: stats.youth, icon: UsersIcon, color: 'green' },
    { label: 'Kids', value: stats.kids, icon: Baby, color: 'amber' },
    { label: 'Families', value: stats.families, icon: Home, color: 'indigo' },
  ];

  const tabConfig: { value: TabType, label: string, icon: React.ElementType }[] = [
    { value: 'all', label: 'All', icon: Users },
    { value: 'men', label: 'Men', icon: User },
    { value: 'women', label: 'Women', icon: User },
    { value: 'youth', label: 'Youth', icon: UsersIcon },
    { value: 'kids', label: 'Kids', icon: Baby },
    { value: 'families', label: 'Families', icon: Home },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-800 to-purple-600 dark:from-purple-400 dark:to-purple-300 bg-clip-text text-transparent">Church Members</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">View, search, and manage all registered members by categories.</p>
        </div>
        <div className="flex flex-wrap gap-2 mt-4 sm:mt-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Export</Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handleExportMembers}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportMembers}>Export as Excel</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={handleImportMembers}><Upload className="h-4 w-4 mr-2" />Import</Button>
          <Button size="sm" onClick={handleAddMember}><Plus className="h-4 w-4 mr-2" />Add Member</Button>
        </div>
      </div>

      {!isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map(stat => (
            <Card key={stat.label} className="bg-white/10 backdrop-blur-lg border border-white/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                  </div>
                  <div className={`h-10 w-10 rounded-full bg-${stat.color}-900/20 flex items-center justify-center`}><stat.icon className={`h-5 w-5 text-${stat.color}-400`} /></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabType)}>
        <TabsList className="grid grid-cols-3 md:grid-cols-6 h-auto p-1 bg-slate-800/80 backdrop-blur-sm border border-slate-700">
          {tabConfig.map(tab => (
            <TabsTrigger key={tab.value} value={tab.value} className="flex items-center gap-2 py-2">
              <tab.icon className="h-4 w-4" /><span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-6">
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input placeholder={`Search ${activeTab}...`} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
                  </div>
                  {activeTab !== 'families' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="outline" className="w-full sm:w-auto capitalize"><Filter className="h-4 w-4 mr-2" />Status: {statusFilter}</Button></DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => setStatusFilter('all')}>All Members</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusFilter('active')}>Active Only</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusFilter('inactive')}>Inactive Only</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                  {(searchTerm || statusFilter !== 'all' && activeTab !== 'families') && <Button variant="ghost" onClick={handleClearFilters}>Clear Filters</Button>}
                </div>
                <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}><RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />Refresh</Button>
              </div>
              <div className="mt-4"><p className="text-sm text-slate-400">
                Showing {activeTab === 'families' ? filteredFamilies.length : filteredMembers.length} results
              </p></div>
            </CardContent>
          </Card>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <Skeleton className="h-96 w-full" />
          ) : (
            activeTab === 'families' ? (
              <div className="space-y-4">
                {filteredFamilies.map(family => (
                  <Card key={family.id} className="overflow-hidden bg-white/10 backdrop-blur-lg border border-white/20">
                    <div className="flex items-center justify-between p-4 hover:bg-slate-800/50 cursor-pointer" onClick={() => toggleFamilyExpansion(family.id)}>
                      <div className="flex items-center gap-3">
                        {expandedFamilies.has(family.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        <div className="h-10 w-10 rounded-full bg-indigo-900/20 flex items-center justify-center"><Home className="h-5 w-5 text-indigo-400" /></div>
                        <div>
                          <h3 className="font-semibold text-white">{family.name}</h3>
                          <p className="text-sm text-slate-400">Head: {family.headOfHousehold} • {family.members.length} members</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-400">{family.phone || 'No contact'}</p>
                    </div>
                    {expandedFamilies.has(family.id) && (
                      <div className="border-t border-slate-700 bg-slate-800/50 p-4 space-y-2">
                        {family.members.map(member => (
                          <div key={member.id} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${member.gender === 'male' ? 'bg-blue-900/20 text-blue-400' : 'bg-pink-900/20 text-pink-400'}`}><User className="h-4 w-4" /></div>
                              <div>
                                <p className="font-medium text-white">{member.name}</p>
                                <p className="text-sm text-slate-400">{member.familyRole || 'Member'} • {member.age || 'N/A'} yrs</p>
                              </div>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${member.isActive ? 'bg-green-900/20 text-green-300' : 'bg-red-900/20 text-red-300'}`}>{member.isActive ? 'Active' : 'Inactive'}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
                {filteredFamilies.length === 0 && <Card className="bg-white/10 backdrop-blur-lg border border-white/20"><CardContent className="pt-6 text-center py-12"><Home className="h-12 w-12 text-slate-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-white">No Families Found</h3></CardContent></Card>}
              </div>
            ) : (
              filteredMembers.length > 0 ? <MembersTable data={filteredMembers} onRefresh={handleRefresh} /> : <Card className="bg-white/10 backdrop-blur-lg border border-white/20"><CardContent className="pt-6 text-center py-12"><Users className="h-12 w-12 text-slate-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-white">No Members Found</h3><p className="text-slate-400">No members match the current filters.</p></CardContent></Card>
            )
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
