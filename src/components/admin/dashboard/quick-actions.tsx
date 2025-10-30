
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, CalendarPlus, UserPlus, Home } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';


export function QuickActions() {
  const {
    setAddMemberSheetOpen,
    setCreateEventSheetOpen,
    setUploadSermonSheetOpen,
    setAddHomeChurchSheetOpen,
  } = useAdmin();
  const router = useRouter();

  const actions = [
    {
      title: 'Add New Member',
      icon: UserPlus,
      onClick: () => setAddMemberSheetOpen(true),
      color: 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400'
    },
    {
      title: 'Create New Event',
      icon: CalendarPlus,
      onClick: () => setCreateEventSheetOpen(true),
      color: 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400'
    },
    {
      title: 'Upload Sermon',
      icon: PlusCircle,
      onClick: () => setUploadSermonSheetOpen(true),
      color: 'bg-green-500/10 hover:bg-green-500/20 text-green-400'
    },
    {
      title: 'Add Home Church',
      icon: Home,
      onClick: () => setAddHomeChurchSheetOpen(true),
      color: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400'
    }
  ];

  return (
    <Card className="bg-slate-900/50 border-slate-700/50">
      <CardHeader>
        <CardTitle className="text-white">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <motion.div
            key={action.title}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Button
              variant="outline"
              className={`w-full h-24 text-base sm:text-lg justify-start p-4 sm:p-6 border-slate-700 text-white transition-all duration-300 hover:shadow-2xl hover:shadow-primary/20 ${action.color}`}
              onClick={action.onClick}
            >
              <action.icon className="h-5 w-5 sm:h-6 sm:w-6 mr-3 sm:mr-4" />
              {action.title}
            </Button>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
