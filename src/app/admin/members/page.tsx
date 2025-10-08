
'use client';

import React, { useState, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import {
  Users,
  User,
  Baby,
  Home,
  ChevronDown,
  ChevronRight,
  Download,
  Upload,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { DocumentData } from 'firebase/firestore';

// --- TYPE DEFINITIONS ---
type Member = DocumentData & {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  isActive: boolean;
  createdAt?: any;
  gender?: 'male' | 'female' | 'other';
  age?: number;
  familyId?: string;
  familyRole?: 'head' | 'spouse' | 'child' | 'other';
  attendanceType?: 'online' | 'physical';
};

type Family = {
  id: string;
  name: string;
  headOfHousehold: Member;
  members: Member[];
};

// --- PAGE SPECIFIC COMPONENTS ---

const StatCard = ({ title, value, icon: Icon, color = 'purple' }: { title: string; value: number | string; icon: React.ElementType; color?: string }) => (
  <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
    <CardContent className="pt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-300">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br from-${color}-500 to-${color}-600/50`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

const MembersTable = ({ members }: { members: Member[] }) => {
  if (members.length === 0) {
    return (
      <Card className="text-center py-10 text-slate-300">
        <CardContent>No members found for this category.</CardContent>
      </Card>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-slate-300">
        <thead className="text-xs text-slate-100 uppercase bg-white/5">
          <tr>
            <th scope="col" className="px-6 py-3">Name</th>
            <th scope="col" className="px-6 py-3">Contact</th>
            <th scope="col" className="px-6 py-3">Age</th>
            <th scope="col" className="px-6 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id} className="border-b border-white/10 hover:bg-white/10">
              <td className="px-6 py-4 font-medium text-white">
                <div>{member.name}</div>
                <div className="text-xs text-slate-400">{member.email}</div>
              </td>
              <td className="px-6 py-4">{member.phone}</td>
              <td className="px-6 py-4">{member.age || 'N/A'}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  member.isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  {member.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const FamilyCard = ({ family }: { family: Family }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="mb-4 !p-0 overflow-hidden">
      <div
        className="flex justify-between items-center p-4 cursor-pointer hover:bg-white/10 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-4">
          {isOpen ? <ChevronDown className="h-5 w-5 text-white" /> : <ChevronRight className="h-5 w-5 text-white" />}
          <div>
            <h4 className="font-bold text-white">{family.name}</h4>
            <p className="text-sm text-slate-300">
              Head: {family.headOfHousehold.name} • {family.members.length} member{family.members.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-200">{family.headOfHousehold.phone}</p>
        </div>
      </div>
      {isOpen && (
        <div className="border-t border-white/10 p-4 bg-black/20">
          <ul className="space-y-2">
            {family.members.map(member => (
              <li key={member.id} className="flex justify-between items-center text-slate-200 p-2 rounded-md hover:bg-white/5">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm ${member.gender === 'male' ? 'bg-blue-900/40 text-blue-300' : 'bg-pink-900/40 text-pink-300'}`}>
                    {member.name.charAt(0)}
                  </div>
                  <div>
                      <span className="font-semibold">{member.name}</span>
                      <span className="text-xs text-slate-400 ml-2">({member.familyRole || 'Member'})</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span>Age: {member.age || 'N/A'}</span>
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


// --- MAIN PAGE COMPONENT ---
export default function ChurchMembersPage() {
  const { members, isLoading, error, refetchMembers } = useAdmin();
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [familySearchTerm, setFamilySearchTerm] = useState('');

  const { men, women, youth, kids, families } = useMemo(() => {
    if (!members) return { men: [], women: [], youth: [], kids: [], families: [] };

    const men = members.filter(m => m.gender === 'male' && m.age >= 18);
    const women = members.filter(m => m.gender === 'female' && m.age >= 18);
    const youth = members.filter(m => m.age >= 13 && m.age <= 17);
    const kids = members.filter(m => m.age < 13);
    
    const familiesMap = new Map<string, Member[]>();
    // First, group all members by their familyId
    members.forEach(member => {
        if (member.familyId) {
            if (!familiesMap.has(member.familyId)) {
                familiesMap.set(member.familyId, []);
            }
            familiesMap.get(member.familyId)!.push(member);
        } else {
            // Treat members without a familyId as a family of one
            familiesMap.set(member.id, [member]);
        }
    });

    const groupedFamilies: Family[] = [];
    familiesMap.forEach((familyMembers, familyId) => {
        const head = familyMembers.find(m => m.familyRole === 'head') || familyMembers[0];
        if (head) {
            groupedFamilies.push({
                id: familyId,
                name: `${head.name.split(' ').slice(-1)[0]} Household`,
                headOfHousehold: head,
                members: familyMembers.sort((a, b) => {
                    if (a.familyRole === 'head') return -1;
                    if (b.familyRole === 'head') return 1;
                    return (a.age || 99) - (b.age || 99);
                }),
            });
        }
    });

    return { men, women, youth, kids, families: groupedFamilies };
  }, [members]);


  const stats = useMemo(() => ({
    total: members.length,
    men: men.length,
    women: women.length,
    youth: youth.length,
    kids: kids.length,
    families: families.length,
  }), [members, men, women, youth, kids, families]);

  const filteredMembers = useMemo(() => {
    let result: Member[];
    switch (activeTab.toLowerCase()) {
        case 'men': result = men; break;
        case 'women': result = women; break;
        case 'youth': result = youth; break;
        case 'kids': result = kids; break;
        default: result = members;
    }
    
    if (searchTerm) {
      const lowercasedFilter = searchTerm.toLowerCase();
      result = result.filter(member =>
        (member.name?.toLowerCase() || '').includes(lowercasedFilter) ||
        (member.email?.toLowerCase() || '').includes(lowercasedFilter) ||
        (member.phone?.toLowerCase() || '').includes(lowercasedFilter)
      );
    }
    return result;
  }, [members, men, women, youth, kids, activeTab, searchTerm]);

  const filteredFamilies = useMemo(() => {
    if (!familySearchTerm) return families;
    
    const lowercasedFilter = familySearchTerm.toLowerCase();
    return families.filter(family => {
        const headName = family.headOfHousehold.name.toLowerCase();
        const familyName = family.name.toLowerCase();
        return headName.includes(lowercasedFilter) ||
               familyName.includes(lowercasedFilter) ||
               family.members.some(member => member.name.toLowerCase().includes(lowercasedFilter));
    });
  }, [families, familySearchTerm]);


  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 pt-8">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
      );
    }

    if (activeTab === 'Families') {
      return (
        <div>
          <Card className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by family name, head of household..."
                className="pl-10"
                value={familySearchTerm}
                onChange={(e) => setFamilySearchTerm(e.target.value)}
              />
            </div>
          </Card>
          {filteredFamilies.length > 0 ? (
            filteredFamilies.map(family => <FamilyCard key={family.id} family={family} />)
          ) : (
            <div className="text-center py-10 text-slate-300">No families found.</div>
          )}
        </div>
      );
    }

    return (
      <div>
        <Card className="mb-6">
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
              <Button variant="secondary" onClick={refetchMembers} className="w-full sm:w-auto">
                <RefreshCw className="mr-2 h-4 w-4" /> Refresh
              </Button>
              <div className="text-sm text-slate-400 whitespace-nowrap">
                Showing {filteredMembers.length} of {members.length}
              </div>
            </div>
          </div>
        </Card>
        <Card className="!p-0">
          <MembersTable members={filteredMembers} />
        </Card>
      </div>
    );
  };
  
  return (
    <div className="p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">Church Members</h1>
            <p className="text-slate-400 mt-1">View, search, and manage all registered members by categories.</p>
          </div>
          <div className="flex items-center gap-2 mt-4 sm:mt-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary"><Download className="mr-2 h-4 w-4" /> Export</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => alert('Exporting as CSV...')}>Export as CSV</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => alert('Exporting as Excel...')}>Export as Excel</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="secondary"><Upload className="mr-2 h-4 w-4" /> Import</Button>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Member</Button>
          </div>
        </header>

        {/* Statistics Section */}
        <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <StatCard title="Total Members" value={stats.total} icon={Users} color="purple" />
          <StatCard title="Men" value={stats.men} icon={User} color="blue" />
          <StatCard title="Women" value={stats.women} icon={User} color="pink" />
          <StatCard title="Youth" value={stats.youth} icon={Users} color="green" />
          <StatCard title="Kids" value={stats.kids} icon={Baby} color="yellow" />
          <StatCard title="Families" value={stats.families} icon={Home} color="indigo" />
        </section>

        {/* Tabbed Interface */}
        <main>
          <Tabs defaultValue="All" onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 sm:flex sm:w-auto mb-6">
              <TabsTrigger value="All"><Users className="mr-2 h-4 w-4"/>All</TabsTrigger>
              <TabsTrigger value="Men"><User className="mr-2 h-4 w-4"/>Men</TabsTrigger>
              <TabsTrigger value="Women"><User className="mr-2 h-4 w-4"/>Women</TabsTrigger>
              <TabsTrigger value="Youth"><Users className="mr-2 h-4 w-4"/>Youth</TabsTrigger>
              <TabsTrigger value="Kids"><Baby className="mr-2 h-4 w-4"/>Kids</TabsTrigger>
              <TabsTrigger value="Families"><Home className="mr-2 h-4 w-4"/>Families</TabsTrigger>
            </TabsList>
            
            <TabsContent value="All">{renderContent()}</TabsContent>
            <TabsContent value="Men">{renderContent()}</TabsContent>
            <TabsContent value="Women">{renderContent()}</TabsContent>
            <TabsContent value="Youth">{renderContent()}</TabsContent>
            <TabsContent value="Kids">{renderContent()}</TabsContent>
            <TabsContent value="Families">{renderContent()}</TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
