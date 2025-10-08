
'use client';

import React, { useState, useMemo } from 'react';
import { MembersTable } from '@/components/admin/members/members-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { 
  Plus, 
  Download, 
  Upload, 
  Users, 
  Search,
  Filter,
  RefreshCw
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type TabValue = 'all' | 'men' | 'women' | 'youth' | 'kids' | 'families';

export default function MembersPage() {
  const { members, isLoading, error, refetchMembers } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [activeTab, setActiveTab] = useState<TabValue>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter and search members
  const filteredMembers = useMemo(() => {
    if (!members) return [];
    return members.filter(member => {
      // Tab filter
      let matchesTab = false;
      switch (activeTab) {
        case 'men':
          matchesTab = member.gender === 'male';
          break;
        case 'women':
          matchesTab = member.gender === 'female';
          break;
        case 'youth':
          matchesTab = member.category === 'youth';
          break;
        case 'kids':
          matchesTab = member.category === 'kid';
          break;
        case 'families':
          matchesTab = member.registrationType === 'family' && member.isPrimary;
          break;
        case 'all':
        default:
          matchesTab = true;
          break;
      }
      
      const matchesSearch = 
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.phone?.includes(searchTerm);
      
      const matchesStatus = 
        statusFilter === 'all' || 
        (statusFilter === 'active' && member.isActive) ||
        (statusFilter === 'inactive' && !member.isActive);
      
      return matchesTab && matchesSearch && matchesStatus;
    });
  }, [members, searchTerm, statusFilter, activeTab]);

  // Calculate statistics for tabs
  const tabCounts = useMemo(() => {
    if (!members) return { all: 0, men: 0, women: 0, youth: 0, kids: 0, families: 0 };
    return {
      all: members.length,
      men: members.filter(m => m.gender === 'male').length,
      women: members.filter(m => m.gender === 'female').length,
      youth: members.filter(m => m.category === 'youth').length,
      kids: members.filter(m => m.category === 'kid').length,
      families: members.filter(m => m.registrationType === 'family' && m.isPrimary).length,
    };
  }, [members]);

  const handleExportMembers = () => {
    console.log('Exporting members...');
  };

  const handleImportMembers = () => {
    console.log('Importing members...');
  };

  const handleAddMember = () => {
    console.log('Adding new member...');
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchMembers?.();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-800 to-purple-600 dark:from-purple-400 dark:to-purple-300 bg-clip-text text-transparent">
            Church Members
          </h1>
        </div>
        <Card className="border-red-200 dark:border-red-800 bg-red-500/10 backdrop-blur-lg">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-medium text-red-100 dark:text-red-100 mb-2">
                Failed to Load Members
              </h3>
              <p className="text-red-300 dark:text-red-300 mb-4">
                {error.message || 'An error occurred while loading members data.'}
              </p>
              <Button onClick={handleRefresh} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  const tabs: { value: TabValue; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'men', label: 'Men' },
    { value: 'women', label: 'Women' },
    { value: 'youth', label: 'Youth' },
    { value: 'kids', label: 'Kids' },
    { value: 'families', label: 'Families' },
  ];


  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-800 to-purple-600 dark:from-purple-400 dark:to-purple-300 bg-clip-text text-transparent">
            Church Members
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            View, search, and manage all registered members.
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 mt-4 sm:mt-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handleExportMembers}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportMembers}>
                Export as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportMembers}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="sm" onClick={handleImportMembers}>
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          
          <Button size="sm" onClick={handleAddMember}>
            <Plus className="h-4 w-4 mr-2" />
            Add Member
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabValue)}>
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 bg-slate-800/80 backdrop-blur-sm border border-slate-700">
           {tabs.map(tab => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label} ({tabCounts[tab.value]})
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-6">
            {/* Search and Filters */}
            {!isLoading && (
              <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <Input
                          placeholder="Search members..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="w-full sm:w-auto capitalize">
                            <Filter className="h-4 w-4 mr-2" />
                            Status: {statusFilter}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                            All Members
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setStatusFilter('active')}>
                            Active Only
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setStatusFilter('inactive')}>
                            Inactive Only
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      {(searchTerm || statusFilter !== 'all') && (
                        <Button 
                          variant="ghost" 
                          onClick={handleClearFilters}
                          className="w-full sm:w-auto"
                        >
                          Clear Filters
                        </Button>
                      )}
                    </div>

                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                      Refresh
                    </Button>
                  </div>

                  {/* Results count */}
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Showing {filteredMembers.length} of {tabCounts[activeTab]} members
                      {searchTerm && (
                        <span> for "<strong>{searchTerm}</strong>"</span>
                      )}
                    </p>
                    
                    {filteredMembers.length === 0 && members.length > 0 && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleClearFilters}
                      >
                        Clear search and filters
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Content */}
            {isLoading ? (
              <div className="space-y-4 mt-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-96 w-full" />
              </div>
            ) : (
                <div className="mt-6">
                {filteredMembers.length === 0 && members.length > 0 ? (
                    <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                    <CardContent className="pt-6">
                        <div className="text-center py-12">
                        <Search className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-100 dark:text-white mb-2">
                            No members match your search
                        </h3>
                        <p className="text-slate-400 dark:text-slate-400 mb-4">
                            Try adjusting your search terms or filters.
                        </p>
                        <Button onClick={handleClearFilters}>
                            Clear Filters
                        </Button>
                        </div>
                    </CardContent>
                    </Card>
                ) : filteredMembers.length === 0 && members.length === 0 ? (
                     <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
                        <CardContent className="pt-6">
                            <div className="text-center py-12">
                            <Users className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-slate-100 dark:text-white mb-2">
                                No members found
                            </h3>
                            <p className="text-slate-400 dark:text-slate-400 mb-4">
                                Get started by adding your first church member.
                            </p>
                            <Button onClick={handleAddMember}>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Member
                            </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <MembersTable data={filteredMembers} onRefresh={handleRefresh} />
                )}
                </div>
            )}
        </div>
      </Tabs>
    </div>
  );
}
