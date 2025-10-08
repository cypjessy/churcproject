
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
import { Skeleton } from '@/components/ui/skeleton';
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
import { MembersTable } from '@/components/admin/members/members-table';
import type { DocumentData } from 'firebase/firestore';


// --- PAGE SPECIFIC COMPONENTS ---

const StatCard = ({ title, value, icon: Icon, iconClassName, colorClassName = 'purple' }: { title: string, value: number, icon: React.ElementType, iconClassName?: string, colorClassName?: string }) => {
    const colorVariants: Record<string, { bg: string; text: string }> = {
        purple: { bg: 'bg-purple-100 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400' },
        blue: { bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400' },
        pink: { bg: 'bg-pink-100 dark:bg-pink-900/20', text: 'text-pink-600 dark:text-pink-400' },
        green: { bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-600 dark:text-green-400' },
        amber: { bg: 'bg-amber-100 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400' },
        indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/20', text: 'text-indigo-600 dark:text-indigo-400' },
    };

    const colors = colorVariants[colorClassName] || colorVariants.purple;

    return (
        <Card>
            <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            {title}
                        </p>
                        <p className={`text-2xl font-bold text-slate-900 dark:text-white`}>
                            {value}
                        </p>
                    </div>
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${colors.bg}`}>
                        <Icon className={`h-5 w-5 ${colors.text}`} />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
};


const FamilyCard = ({ family, members, isExpanded, onToggle }: { family: any, members: any[], isExpanded: boolean, onToggle: () => void }) => {
  const head = members.find(m => m.familyRole === 'head') || members[0];
  const familyName = head ? `${head.name.split(' ').pop()} Household` : 'Unknown Family';

  return (
    <Card className="mb-4 !p-0 overflow-hidden">
      <div
        className="flex flex-col sm:flex-row justify-between sm:items-center p-4 cursor-pointer hover:bg-white/10 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          {isExpanded ? <ChevronDown className="h-5 w-5 text-white flex-shrink-0" /> : <ChevronRight className="h-5 w-5 text-white flex-shrink-0" />}
          <div>
            <h4 className="font-bold text-white">{familyName}</h4>
            <p className="text-sm text-slate-300">
              Head: {head.name} • {members.length} member{members.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right mt-2 sm:mt-0">
          <p className="text-sm text-slate-200">{head.phone}</p>
        </div>
      </div>
      {isExpanded && (
        <div className="border-t border-white/10 p-4 bg-black/20">
          <h4 className="font-medium text-white mb-3">Family Members</h4>
          <ul className="space-y-2">
            {members.map(member => (
              <li key={member.id} className="flex flex-col sm:flex-row justify-between sm:items-center text-slate-200 p-2 rounded-md hover:bg-white/5">
                <div className="flex items-center gap-3 mb-2 sm:mb-0">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        member.gender === 'male'
                            ? 'bg-blue-100/10 text-blue-300'
                            : 'bg-pink-100/10 text-pink-300'
                    }`}>
                        <User className="h-4 w-4" />
                    </div>
                    <div>
                        <span className="font-semibold">{member.name}</span>
                        <span className="text-xs text-slate-400 ml-2">({member.familyRole || 'Member'})</span>
                    </div>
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
  );
};


export default function ChurchMembersPage() {
  const { members, isLoading, refetchMembers } = useAdmin();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [familySearchTerm, setFamilySearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedFamilies, setExpandedFamilies] = useState<Set<string>>(new Set());

  const { men, women, youth, kids, families } = useMemo(() => {
    const men = members.filter(m => m.gender === 'male');
    const women = members.filter(m => m.gender === 'female');
    const youth = members.filter(m => m.category === 'youth');
    const kids = members.filter(m => m.category === 'kid');

    const familyMap = new Map<string, DocumentData[]>();
    members.forEach(member => {
        if (member.familyId) {
            if (!familyMap.has(member.familyId)) {
                familyMap.set(member.familyId, []);
            }
            familyMap.get(member.familyId)?.push(member);
        } else {
            // Treat members without a familyId as a single-person family
            const singleFamilyId = `single_${member.id}`;
            if (!familyMap.has(singleFamilyId)) {
                familyMap.set(singleFamilyId, [member]);
            }
        }
    });

    const families = Array.from(familyMap.values());
    
    return { men, women, youth, kids, families };
  }, [members]);
  
  const stats = useMemo(() => ({
    total: members.length,
    men: men.length,
    women: women.length,
    youth: youth.length,
    kids: kids.length,
    families: families.filter(f => f.length > 1).length, // Count multi-person families
  }), [members, men, women, youth, kids, families]);

  const filteredData = useMemo(() => {
    if (activeTab === 'families') {
        if (!familySearchTerm) return families;
        const lowercasedFilter = familySearchTerm.toLowerCase();
        return families.filter(familyMembers => {
            const head = familyMembers.find(m => m.familyRole === 'head') || familyMembers[0];
            if (!head) return false;

            const familyName = `${head.name.split(' ').pop()} Household`.toLowerCase();
            
            return familyName.includes(lowercasedFilter) ||
                   familyMembers.some(member => member.name && member.name.toLowerCase().includes(lowercasedFilter));
        });
    }

    let dataSet;
    switch (activeTab) {
        case 'men': dataSet = men; break;
        case 'women': dataSet = women; break;
        case 'youth': dataSet = youth; break;
        case 'kids': dataSet = kids; break;
        default: dataSet = members;
    }

    if (!searchTerm) return dataSet;
    const lowercasedFilter = searchTerm.toLowerCase();
    return dataSet.filter(member =>
        (member.name && member.name.toLowerCase().includes(lowercasedFilter)) ||
        (member.email && member.email.toLowerCase().includes(lowercasedFilter)) ||
        (member.phone && member.phone.toLowerCase().includes(lowercasedFilter))
    );
  }, [activeTab, members, men, women, youth, kids, families, searchTerm, familySearchTerm]);
  

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchMembers();
    setTimeout(() => setIsRefreshing(false), 500);
  };
  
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
      return (
        <div className="space-y-4 pt-6">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      )
    }

    if (activeTab === 'families') {
      return (
        <div className="pt-6">
          <Card className="mb-6">
              <CardContent className="pt-6">
                  <div className="relative w-full sm:w-auto flex-grow">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                          placeholder="Search by family name, head of household..."
                          className="pl-10 w-full"
                          value={familySearchTerm}
                          onChange={(e) => setFamilySearchTerm(e.target.value)}
                      />
                  </div>
              </CardContent>
          </Card>
          {(filteredData as DocumentData[][]).length > 0 ? (
            (filteredData as DocumentData[][]).map(familyMembers => {
                const familyId = familyMembers[0].familyId || `single_${familyMembers[0].id}`;
                return (
                    <FamilyCard
                        key={familyId}
                        family={{ id: familyId }}
                        members={familyMembers}
                        isExpanded={expandedFamilies.has(familyId)}
                        onToggle={() => toggleFamilyExpansion(familyId)}
                    />
                )
            })
          ) : (
            <Card>
                <CardContent className="pt-6 text-center text-slate-400 py-10">
                    No families found.
                </CardContent>
            </Card>
          )}
        </div>
      );
    }

    return (
      <div className="pt-6">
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
                    <div className="text-sm text-slate-400 whitespace-nowrap">
                        Showing {(filteredData as DocumentData[]).length} results
                    </div>
                </div>
            </CardContent>
        </Card>
        <Card className="!p-0">
          <MembersTable data={filteredData as DocumentData[]} onRefresh={handleRefresh} />
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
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

      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        { isLoading ? (
          Array.from({length: 6}).map((_, i) => <Skeleton key={i} className="h-24" />)
        ) : (
          <>
            <StatCard title="Total Members" value={stats.total} icon={Users} colorClassName="purple" />
            <StatCard title="Men" value={stats.men} icon={User} colorClassName="blue" />
            <StatCard title="Women" value={stats.women} icon={User} colorClassName="pink" />
            <StatCard title="Youth" value={stats.youth} icon={Users} colorClassName="green" />
            <StatCard title="Kids" value={stats.kids} icon={Baby} colorClassName="amber" />
            <StatCard title="Families" value={stats.families} icon={Home} colorClassName="indigo" />
          </>
        )}
      </section>

      <main>
        <Tabs defaultValue="all" onValueChange={(value) => setActiveTab(value as string)}>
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
