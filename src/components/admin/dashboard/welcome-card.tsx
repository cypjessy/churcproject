'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';

interface WelcomeCardProps {
  name: string;
}

export function WelcomeCard({ name }: WelcomeCardProps) {
  return (
    <Card className="bg-gradient-to-r from-blue-900/50 via-purple-900/50 to-slate-900/50 border-slate-700/50">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ rotate: [0, 20, -10, 20, 0] }}
            transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity, repeatDelay: 2 }}
            className="text-4xl"
          >
            👋
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold text-white">
              Welcome back, {name}!
            </h2>
            <p className="text-slate-400">Here's what's happening in your church today.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
