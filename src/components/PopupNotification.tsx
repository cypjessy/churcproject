'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

type Position = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

interface PopupNotificationProps {
  show: boolean;
  onClose: () => void;
  title: string;
  description: string;
  icon?: React.ElementType;
  position?: Position;
}

const positionClasses: Record<Position, string> = {
  'top-right': 'top-6 right-6',
  'top-left': 'top-6 left-6',
  'bottom-right': 'bottom-6 right-6',
  'bottom-left': 'bottom-6 left-6',
};

const animationVariants = {
    'top-right': { initial: { opacity: 0, x: 100 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 100 } },
    'top-left': { initial: { opacity: 0, x: -100 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -100 } },
    'bottom-right': { initial: { opacity: 0, y: 100 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 100 } },
    'bottom-left': { initial: { opacity: 0, y: 100 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 100 } },
};

export const PopupNotification: React.FC<PopupNotificationProps> = ({
  show,
  onClose,
  title,
  description,
  icon: Icon = Bell,
  position = 'bottom-right',
}) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          variants={animationVariants[position]}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          className={cn('fixed z-50 w-full max-w-sm', positionClasses[position])}
        >
          <Card className="bg-slate-900/80 backdrop-blur-lg border-primary/50 shadow-2xl">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 h-7 w-7 text-gray-400 hover:text-white"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
            <CardHeader className="flex flex-row items-center gap-4 pt-6 pb-4 pr-10">
              <div className="bg-primary/20 text-primary p-3 rounded-full border border-primary/30">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold">{title}</CardTitle>
                <CardDescription className="text-sm text-gray-300">
                  {description}
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
