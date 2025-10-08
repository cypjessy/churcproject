'use client';

import React, { useState, useMemo, FC } from 'react';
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
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

// --- PAGE SPECIFIC COMPONENTS ---

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
}

const StatCard: FC<StatCardProps> = ({ title, value, icon: Icon }) => (
  <Card className="flex flex-col justify-between">
    <CardContent className="pt-6">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-slate-300">{title}</h3>
        <Icon className="h-5 w-5 text-slate-400" />
      </div>
      <p className="text-2xl font-bold text-white mt-2">{value}</p>
    </CardContent>
  </Card>
);

const MembersTable = ({ members }: { members: any[] }) => {
  if (members.length === 0) {
    return <div className="text-center py-10 text-slate-300">No members found.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-slate-300">
        <thead className="text-xs text-slate-100 uppercase bg-white/5">
          <tr>
            <th scope="col" className="px-6 py-3">Name</th>
            <th scope="col" className="px-6 py-3 hidden md:table-cell">Contact</th>
            <th scope="col" className="px-6 py-3 hidden lg:table-cell">Age</th>
            <th scope="col" className="px-6 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id} className="border-b border-white/10 hover:bg-white/10">
              <td className="px-6 py-4 font-medium text-white">
                <div>{member.name}</div>
                <div className="text-xs text-slate-400 md:hidden">{member.phone}</div>
                <div className="text-xs text-slate-400 hidden md:block">{member.email}</div>
              </td>
              <td className="px-6 py-4 hidden md:table-cell">{member.phone}</td>
              <td className="px-6 py-4 hidden lg:table-cell">{member.age || 'N/A'}</td>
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

const FamilyCard = ({ family, members }: { family: any, members: any[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const head = members.find(m => m.familyRole === 'head') || members[0];
  const familyName = head ? `${head.name.split(' ')[1]} Household` : 'Unknown Family';

  return (
    <Card className="mb-4 !p-0 overflow-hidden">
      <div
        className="flex flex-col sm:flex-row justify-between sm:items-center p-4 cursor-pointer hover:bg-white/10 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-4">
          {isOpen ? <ChevronDown className="h-5 w-5 text-white flex-shrink-0" /> : <ChevronRight className="h-5 w-5 text-white flex-shrink-0" />}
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
      {isOpen && (
        <div className="border-t border-white/10 p-4 bg-black/20">
          <ul className="space-y-2">
            {members.map(member => (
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
  );
};

// --- MAIN PAGE COMPONENT ---

export default function ChurchMembersPage() {
  const { members, isLoading, refetchMembers } = useAdmin();
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [familySearchTerm, setFamilySearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchMembers();
    // Add a small delay to show the refresh animation
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const { men, women, youth, kids } = useMemo(() => {
    const men = members.filter(m => m.gender === 'male' && m.age >= 18);
    const women = members.filter(m => m.gender === 'female' && m.age >= 18);
    const youth = members.filter(m => m.age >= 13 && m.age <= 17);
    const kids = members.filter(m => m.age < 13);
    return { men, women, youth, kids };
  }, [members]);

  const families = useMemo(() => {
    const familiesMap = new Map<string, any[]>();
    
    // First, group all members with a familyId
    members.forEach(member => {
        if(member.familyId) {
            if (!familiesMap.has(member.familyId)) {
                familiesMap.set(member.familyId, []);
            }
            familiesMap.get(member.familyId)?.push(member);
        }
    });

    // Then, create "families" for members without a familyId
    members.forEach(member => {
      if (!member.familyId) {
        // Use a unique ID for single-member families to avoid collisions
        const singleFamilyId = `single_${member.id}`;
        if (!familiesMap.has(singleFamilyId)) {
          familiesMap.set(singleFamilyId, [member]);
        }
      }
    });
    
    let familiesArray = Array.from(familiesMap.values());
    
    if (familySearchTerm) {
        const lowercasedFilter = familySearchTerm.toLowerCase();
        familiesArray = familiesArray.filter(familyMembers => {
            const head = familyMembers.find(m => m.familyRole === 'head') || familyMembers[0];
            const familyLastName = head.name.split(' ').pop()?.toLowerCase();
            const familyName = `${familyLastName} Household`.toLowerCase();
            
            return familyName.includes(lowercasedFilter) ||
                   familyMembers.some(member => member.name.toLowerCase().includes(lowercasedFilter));
        });
    }

    return familiesArray;
  }, [members, familySearchTerm]);

  const stats = useMemo(() => ({
    total: members.length,
    men: men.length,
    women: women.length,
    youth: youth.length,
    kids: kids.length,
    families: families.length,
  }), [members, men, women, youth, kids, families]);

  const filteredMembers = useMemo(() => {
    let result = members;
    if (activeTab === 'Men') result = men;
    else if (activeTab === 'Women') result = women;
    else if (activeTab === 'Youth') result = youth;
    else if (activeTab === 'Kids') result = kids;
    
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
  

  const renderContent = () => {
    if (isLoading) {
      return <Skeleton className="h-96 w-full mt-6" />
    }

    if (activeTab === 'Families') {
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
          {families.length > 0 ? (
            families.map(familyMembers => <FamilyCard key={familyMembers[0].familyId || `single_${familyMembers[0].id}`} members={familyMembers} />)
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
          <MembersTable members={filteredMembers} />
        </Card>
      </div>
    );
  };
  
  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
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
          <Tabs defaultValue="All" onValueChange={setActiveTab}>
            <TabsList className="mb-6 grid grid-cols-3 sm:grid-cols-6 h-auto">
              <TabsTrigger value="All"><Users className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">All</span></TabsTrigger>
              <TabsTrigger value="Men"><User className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Men</span></TabsTrigger>
              <TabsTrigger value="Women"><User className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Women</span></TabsTrigger>
              <TabsTrigger value="Youth"><Users className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Youth</span></TabsTrigger>
              <TabsTrigger value="Kids"><Baby className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Kids</span></TabsTrigger>
              <TabsTrigger value="Families"><Home className="mr-0 sm:mr-2 h-4 w-4"/><span className="hidden sm:inline">Families</span></TabsTrigger>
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
