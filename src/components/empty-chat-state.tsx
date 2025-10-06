
'use client';

import { MessageSquare, Archive } from 'lucide-react';

interface EmptyChatStateProps {
  title?: string;
  description?: string;
  icon?: 'message' | 'archive';
}

export function EmptyChatState({ 
  title = "No messages found",
  description = "This conversation doesn't contain any messages yet.",
  icon = 'message'
}: EmptyChatStateProps) {
  const IconComponent = icon === 'message' ? MessageSquare : Archive;

  return (
    <div className="text-center py-12 border-2 border-dashed rounded-lg border-slate-700">
      <IconComponent className="mx-auto h-12 w-12 text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-white mb-2">
        {title}
      </h3>
      <p className="text-gray-400 max-w-sm mx-auto">
        {description}
      </p>
    </div>
  );
}
