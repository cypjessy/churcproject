
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ChatMessageSkeletonProps {
  count?: number;
  variant?: 'user' | 'ai' | 'mixed';
}

export function ChatMessageSkeleton({ 
  count = 3, 
  variant = 'mixed' 
}: ChatMessageSkeletonProps) {
  const getSkeletons = () => {
    if (variant === 'user') {
      return Array(count).fill(null).map((_, i) => (
        <UserMessageSkeleton key={i} />
      ));
    }
    
    if (variant === 'ai') {
      return Array(count).fill(null).map((_, i) => (
        <AIMessageSkeleton key={i} />
      ));
    }

    // Mixed variant (default)
    return Array(count).fill(null).map((_, i) => (
      i % 2 === 0 ? <AIMessageSkeleton key={i} /> : <UserMessageSkeleton key={i} />
    ));
  };

  return <>{getSkeletons()}</>;
}

function UserMessageSkeleton() {
  return (
    <div className="flex items-start gap-3 justify-end">
      <div className="flex flex-col items-end flex-1 max-w-lg">
        <Skeleton className="h-16 w-3/4 rounded-xl bg-slate-800" />
        <Skeleton className="h-4 w-20 mt-1 bg-slate-800" />
      </div>
      <Skeleton className="h-9 w-9 rounded-full bg-slate-700" />
    </div>
  );
}

function AIMessageSkeleton() {
  return (
    <div className="flex items-start gap-3 justify-start">
      <Skeleton className="h-9 w-9 rounded-full bg-primary/50" />
      <div className="flex flex-col flex-1 max-w-lg">
        <Skeleton className="h-24 w-3/4 rounded-xl bg-slate-800" />
        <Skeleton className="h-4 w-24 mt-1 bg-slate-800" />
      </div>
    </div>
  );
}
