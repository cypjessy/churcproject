'use client';

import * as React from 'react';
import Select from 'react-select';
import { useTheme } from 'next-themes';
import type { Member } from '@/contexts/admin-context';
import { cn } from '@/lib/utils';

interface MemberSelectProps {
  availableMembers: Member[];
  selectedMemberId?: string;
  onMemberSelect: (memberId: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function MemberSelect({
  availableMembers,
  selectedMemberId,
  onMemberSelect,
  placeholder = "Select a member...",
  disabled = false,
}: MemberSelectProps) {
  const { theme } = useTheme();
  
  const options = React.useMemo(
    () => availableMembers.map(m => ({ 
        value: m.id, 
        label: m.memberNumber ? `${m.name} No.${m.memberNumber}` : m.name 
    })),
    [availableMembers]
  );
  
  const selectedOption = React.useMemo(
    () => options.find(o => o.value === selectedMemberId) || null,
    [options, selectedMemberId]
  );
  
  const customStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: 'hsl(var(--input))',
      borderColor: state.isFocused ? 'hsl(var(--ring))' : 'hsl(var(--border))',
      boxShadow: state.isFocused ? '0 0 0 1px hsl(var(--ring))' : 'none',
      '&:hover': {
        borderColor: 'hsl(var(--ring))',
      },
      minHeight: '40px',
    }),
    menu: (provided: any) => ({
      ...provided,
      backgroundColor: 'hsl(var(--popover))',
      border: '1px solid hsl(var(--border))',
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? 'hsl(var(--primary))'
        : state.isFocused
        ? 'hsl(var(--accent))'
        : 'transparent',
      color: state.isSelected ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
      '&:active': {
        backgroundColor: 'hsl(var(--primary))',
      },
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: 'hsl(var(--foreground))',
    }),
    input: (provided: any) => ({
      ...provided,
      color: 'hsl(var(--foreground))',
    }),
    placeholder: (provided: any) => ({
        ...provided,
        color: 'hsl(var(--muted-foreground))',
    }),
  };

  return (
    <Select
        instanceId="member-select"
        options={options}
        value={selectedOption}
        onChange={(option) => onMemberSelect(option ? option.value : '')}
        placeholder={placeholder}
        isDisabled={disabled}
        styles={customStyles}
        isClearable
    />
  );
}
