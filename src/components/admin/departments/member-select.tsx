'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import type { Member } from '@/contexts/admin-context';

interface MemberSelectProps {
  availableMembers: Member[];
  selectedMemberId: string | undefined;
  onMemberSelect: (memberId: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function MemberSelect({
  availableMembers,
  selectedMemberId,
  onMemberSelect,
  placeholder = "Select a member...",
  disabled = false
}: MemberSelectProps) {
  const [open, setOpen] = React.useState(false);

  const selectedMember = React.useMemo(() => {
    return availableMembers.find(member => member.id === selectedMemberId);
  }, [selectedMemberId, availableMembers]);

  const handleSelect = (currentValue: string) => {
    const memberId = availableMembers.find(member => member.id.toLowerCase() === currentValue.toLowerCase())?.id;
    if (memberId) {
      onMemberSelect(memberId);
    }
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", !selectedMemberId && "text-muted-foreground")}
          disabled={disabled}
        >
          {selectedMember ? selectedMember.name : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput placeholder="Search member..." />
          <CommandList>
            <CommandEmpty>No available members found.</CommandEmpty>
            <CommandGroup>
              {availableMembers.map((member) => (
                <CommandItem
                  key={member.id}
                  value={member.id}
                  onSelect={handleSelect}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedMemberId === member.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {member.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
