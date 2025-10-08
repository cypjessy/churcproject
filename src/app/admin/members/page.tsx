'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  User,
  Baby,
  Home,
  ChevronDown,
  ChevronRight,
  FileDown,
  Upload,
  PlusCircle,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { MembersTable } from '@/components/admin/members/members-table';

export default function ChurchMembersPage() {
  const { members, isLoading, refetchMembers } = useAdmin();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [familySearchTerm, setFamilySearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedFamilies, setExpandedFamilies] = useState<Set<string>>(new Set());

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchMembers();
    // Add a small delay to show the refresh animation
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const { men, women, youth, kids, families } = useMemo(() => {
    const men = members.filter(m => m.gender === 'male' && m.category === 'parent');
    const women = members.filter(m => m.gender === 'female' && m.category === 'parent');
    const youth = members.filter(m => m.category === 'youth');
    const kids = members.filter(m => m.category === 'kid');
    
    const familiesMap = new Map<string, any[]>();
    members.forEach(member => {
        const id = member.familyId || `single_${member.id}`;
        if (!familiesMap.has(id)) {
            familiesMap.set(id, []);
        }
        familiesMap.get(id)?.push(member);
    });
    const families = Array.from(familiesMap.values());

    return { men, women, youth, kids, families };
  }, [members]);

  const stats = useMemo(() => ({
    total: members.length,
    men: men.length,
    women: women.length,
    youth: youth.length,
    kids: kids.length,
    families: families.filter(f => f.length > 1).length,
  }), [members, men, women, youth, kids, families]);

  const filteredMembers = useMemo(() => {
    let result: any[] = [];
    if (activeTab === 'all') result = members;
    if (activeTab === 'men') result = men;
    if (activeTab === 'women') result = women;
    if (activeTab === 'youth') result = youth;
    if (activeTab === 'kids') result = kids;
    
    if (searchTerm) {
        const lowercasedFilter = searchTerm.toLowerCase();
        result = result.filter(member =>
            (member.name && member.name.toLowerCase().includes(lowercasedFilter)) ||
            (member.email && member.email.toLowerCase().includes(lowercasedFilter)) ||
            (member.phone && member.phone.toLowerCase().includes(lowercasedFilter))
        );
    }
    return result;
  }, [members, activeTab, searchTerm, men, women, youth, kids]);

  const filteredFamilies = useMemo(() => {
      if (!familySearchTerm) return families;
      const lowercasedFilter = familySearchTerm.toLowerCase();
      return families.filter(familyMembers => {
          const head = familyMembers.find(m => m.familyRole === 'head') || familyMembers[0];
          if (!head) return false;
          const familyLastName = head.name.split(' ').pop()?.toLowerCase();
          const familyName = `${familyLastName} household`.toLowerCase();
          
          return familyName.includes(lowercasedFilter) ||
                 familyMembers.some(member => member.name && member.name.toLowerCase().includes(lowercasedFilter));
      });
  }, [families, familySearchTerm]);
  
  const toggleFamilyExpansion = (familyId: string) => {
    setExpandedFamilies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(familyId)) {
        newSet.delete(familyId);
      } else {
        newSet.add(familyId);
      }
      return newSet;
    });
  };

  const renderContent = () => {
    if (isLoading) {
      return <Skeleton className="h-96 w-full mt-6" />
    }

    if (activeTab === 'families') {
      return (
        <div>
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search by family name, head of household..."
                  className="pl-10"
                  value={familySearchTerm}
                  onChange={(e) => setFamilySearchTerm(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
          {filteredFamilies.length > 0 ? (
            filteredFamilies.map(familyMembers => {
              const familyId = familyMembers[0].familyId || `single_${familyMembers[0].id}`;
              const head = familyMembers.find(m => m.familyRole === 'head') || familyMembers[0];
              const familyName = head ? `${head.name.split(' ').pop()} Household` : 'Unknown Family';
              
              return (
                <Card key={familyId} className="mb-4 !p-0 overflow-hidden">
                  <div
                    className="flex flex-col sm:flex-row justify-between sm:items-center p-4 cursor-pointer hover:bg-white/10 transition-colors"
                    onClick={() => toggleFamilyExpansion(familyId)}
                  >
                    <div className="flex items-center gap-4">
                      {expandedFamilies.has(familyId) ? <ChevronDown className="h-5 w-5 text-white flex-shrink-0" /> : <ChevronRight className="h-5 w-5 text-white flex-shrink-0" />}
                      <div>
                        <h4 className="font-bold text-white">{familyName}</h4>
                        <p className="text-sm text-slate-300">
                          Head: {head.name} • {familyMembers.length} member{familyMembers.length > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right mt-2 sm:mt-0">
                      <p className="text-sm text-slate-200">{head.phone}</p>
                    </div>
                  </div>
                  {expandedFamilies.has(familyId) && (
                    <div className="border-t border-white/10 p-4 bg-black/20">
                      <ul className="space-y-2">
                        {familyMembers.map(member => (
                          <li key={member.id} className="flex flex-col sm:flex-row justify-between sm:items-center text-slate-200 p-2 rounded-md hover:bg-white/5">
                            <div className="mb-2 sm:mb-0">
                              <span className="font-semibold">{member.name}</span>
                              <span className="text-xs text-slate-400 ml-2">({member.familyRole || 'Member'})</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-sm">Age: {member.age || 'N/A'}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                member.isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                              }`}>
                                {member.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>
              )
            })
          ) : (
            <div className="text-center py-10 text-slate-300">No families found.</div>
          )}
        </div>
      );
    }

    return (
      <div>
        <Card className="mb-6">
            <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full sm:w-auto flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Filter by name, email, or phone..."
                            className="pl-10 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing} className="w-full sm:w-auto">
                            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin': ''}`} /> Refresh
                        </Button>
                        <div className="text-sm text-slate-400 whitespace-nowrap">
                            Showing {filteredMembers.length}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
        <Card className="!p-0">
          <MembersTable data={filteredMembers} onRefresh={handleRefresh} />
        </Card>
      </div>
    );
  };
  
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Church Members</h1>
          <p className="text-slate-400 mt-1">View, search, and manage all registered members by categories.</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <FileDown className="mr-2 h-4 w-4" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => alert('Exporting as CSV...')}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => alert('Exporting as Excel...')}>Export as Excel</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline"><Upload className="mr-2 h-4 w-4" /> Import</Button>
          <Button><PlusCircle className="mr-2 h-4 w-4" /> Add Member</Button>
        </div>
      </header>

      {/* Statistics Section */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        { isLoading ? (
          Array.from({length: 6}).map((_, i) => <Skeleton key={i} className="h-24" />)
        ) : (
          <>
            <StatCard title="Total Members" value={stats.total} icon={Users} />
            <StatCard title="Men" value={stats.men} icon={User} />
            <StatCard title="Women" value={stats.women} icon={User} />
            <StatCard title="Youth" value={stats.youth} icon={Users} />
            <StatCard title="Kids" value={stats.kids} icon={Baby} />
            <StatCard title="Families" value={stats.families} icon={Home} />
          </>
        )}
      </section>

      {/* Tabbed Interface */}
      <main>
        <Tabs defaultValue="all" onValueChange={setActiveTab}>
          <TabsList className="mb-6 grid grid-cols-3 sm:grid-cols-6 h-auto">
            <TabsTrigger value="all"><Users className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">All</span></TabsTrigger>
            <TabsTrigger value="men"><User className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Men</span></TabsTrigger>
            <TabsTrigger value="women"><User className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Women</span></TabsTrigger>
            <TabsTrigger value="youth"><Users className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Youth</span></TabsTrigger>
            <TabsTrigger value="kids"><Baby className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Kids</span></TabsTrigger>
            <TabsTrigger value="families"><Home className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Families</span></TabsTrigger>
          </TabsList>
          
          <TabsContent value="all">{renderContent()}</TabsContent>
          <TabsContent value="men">{renderContent()}</TabsContent>
          <TabsContent value="women">{renderContent()}</TabsContent>
          <TabsContent value="youth">{renderContent()}</TabsContent>
          <TabsContent value="kids">{renderContent()}</TabsContent>
          <TabsContent value="families">{renderContent()}</TabsContent>
        </Tabs>
      </main>
    </div>
  );
}