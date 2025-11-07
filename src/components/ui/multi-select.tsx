
'use client';

import * as React from 'react';
import Select from 'react-select';
import { useTheme } from 'next-themes';
import type { GroupBase, StylesConfig } from 'react-select';

export type OptionType = {
  label: string;
  value: string;
  group?: string;
};

interface MultiSelectProps {
  options: OptionType[];
  selected: string[];
  onChange: (selected: string[]) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  className,
  placeholder = 'Select...',
  disabled = false,
}: MultiSelectProps) {
  const { theme } = useTheme();

  const selectedOptions = React.useMemo(
    () => options.filter(option => selected.includes(option.value)),
    [options, selected]
  );
  
  const customStyles: StylesConfig<OptionType, true, GroupBase<OptionType>> = {
    control: (provided, state) => ({
      ...provided,
      backgroundColor: 'hsl(var(--input))',
      borderColor: state.isFocused ? 'hsl(var(--ring))' : 'hsl(var(--border))',
      boxShadow: state.isFocused ? '0 0 0 1px hsl(var(--ring))' : 'none',
      '&:hover': {
        borderColor: 'hsl(var(--ring))',
      },
      minHeight: '40px',
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: 'hsl(var(--popover))',
      border: '1px solid hsl(var(--border))',
      zIndex: 50,
    }),
    option: (provided, state) => ({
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
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: 'hsl(var(--secondary))',
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: 'hsl(var(--secondary-foreground))',
    }),
    multiValueRemove: (provided) => ({
      ...provided,
      color: 'hsl(var(--secondary-foreground))',
      ':hover': {
        backgroundColor: 'hsl(var(--destructive))',
        color: 'hsl(var(--destructive-foreground))',
      },
    }),
    input: (provided) => ({
      ...provided,
      color: 'hsl(var(--foreground))',
    }),
    placeholder: (provided) => ({
      ...provided,
      color: 'hsl(var(--muted-foreground))',
    }),
    groupHeading: (provided) => ({
      ...provided,
      color: 'hsl(var(--muted-foreground))',
      fontSize: '0.75rem',
      textTransform: 'uppercase',
    }),
  };

  return (
    <Select
      isMulti
      instanceId="multi-select-v2"
      options={options}
      value={selectedOptions}
      onChange={(selectedOpts) => onChange(selectedOpts.map(opt => opt.value))}
      placeholder={placeholder}
      isDisabled={disabled}
      styles={customStyles}
      className={className}
    />
  );
}
