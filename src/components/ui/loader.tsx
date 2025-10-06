import { cn } from "@/lib/utils";

export const Loader = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn(
        "h-5 w-5 animate-spin rounded-full border-4 border-current border-r-transparent",
        className
      )}
      role="status"
    />
  );
};
