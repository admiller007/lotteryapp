"use client";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Plus, Search, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface PickerOption {
  value: string;
  label: string;
  /** Second line under the label, e.g. a facility. Also searched. */
  detail?: string;
}

// Every word typed must appear somewhere in the label or detail, in any order.
const matches = (option: PickerOption, query: string) => {
  const haystack = `${option.label} ${option.detail ?? ''}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
};

interface OptionListProps {
  options: PickerOption[];
  query: string;
  setQuery: (q: string) => void;
  isSelected: (value: string) => boolean;
  onPick: (value: string) => void;
  placeholder: string;
  emptyText: string;
  /** Shown as the last row when it isn't an exact match, e.g. "Add 'x'". */
  createLabel?: (query: string) => string;
  onCreate?: (query: string) => void;
}

// Search box plus a filtered list; arrow keys move, Enter picks.
function OptionList({ options, query, setQuery, isSelected, onPick, placeholder, emptyText, createLabel, onCreate }: OptionListProps) {
  const filtered = useMemo(() => options.filter((o) => matches(o, query)), [options, query]);
  const trimmed = query.trim();
  const canCreate = !!onCreate && !!trimmed
    && !options.some((o) => o.label.trim().toLowerCase() === trimmed.toLowerCase());
  const rowCount = filtered.length + (canCreate ? 1 : 0);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (index: number) => {
    if (index < filtered.length) onPick(filtered[index].value);
    else if (canCreate) onCreate!(trimmed);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, rowCount - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (rowCount > 0) choose(active);
    }
  };

  return (
    <div>
      <div className="flex items-center border-b px-3">
        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="flex h-10 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div ref={listRef} role="listbox" className="max-h-64 overflow-y-auto p-1">
        {rowCount === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>}
        {filtered.map((option, index) => {
          const selected = isSelected(option.value);
          return (
            <div
              key={option.value}
              role="option"
              aria-selected={selected}
              data-index={index}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(index)}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm',
                index === active && 'bg-accent text-accent-foreground',
              )}
            >
              <Check className={cn('h-4 w-4 shrink-0', selected ? 'opacity-100' : 'opacity-0')} />
              <div className="flex min-w-0 flex-col">
                <span className="truncate">{option.label}</span>
                {option.detail && <span className="truncate text-xs text-muted-foreground">{option.detail}</span>}
              </div>
            </div>
          );
        })}
        {canCreate && (
          <div
            role="option"
            aria-selected={false}
            data-index={filtered.length}
            onMouseEnter={() => setActive(filtered.length)}
            onClick={() => choose(filtered.length)}
            className={cn(
              'flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm',
              active === filtered.length && 'bg-accent text-accent-foreground',
            )}
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className="truncate">{createLabel ? createLabel(trimmed) : `Add "${trimmed}"`}</span>
          </div>
        )}
      </div>
    </div>
  );
}

const triggerClass =
  'flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

interface SearchableSelectProps {
  options: PickerOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
}

/** A dropdown with a search box, for long lists such as people. */
export function SearchableSelect({
  options, value, onValueChange, placeholder, searchPlaceholder = 'Search...', emptyText = 'No matches.', disabled, className,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find((o) => o.value === value);

  return (
    <Popover modal open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery(''); }}>
      <PopoverTrigger asChild disabled={disabled}>
        <button type="button" role="combobox" aria-expanded={open} className={cn(triggerClass, className)}>
          {selected ? (
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="truncate">{selected.label}</span>
              {selected.detail && <span className="truncate text-xs text-muted-foreground">{selected.detail}</span>}
            </span>
          ) : (
            <span className="truncate text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[16rem] p-0" align="start">
        <OptionList
          options={options}
          query={query}
          setQuery={setQuery}
          isSelected={(v) => v === value}
          onPick={(v) => { onValueChange(v); setOpen(false); setQuery(''); }}
          placeholder={searchPlaceholder}
          emptyText={emptyText}
        />
      </PopoverContent>
    </Popover>
  );
}

interface FacilityMultiSelectProps {
  /** Facilities to offer, e.g. every facility a user belongs to. */
  facilities: string[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  id?: string;
}

const sameFacility = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Pick several facilities from a searchable list. A facility not in the list
 * can still be typed and added.
 */
export function FacilityMultiSelect({ facilities, value, onChange, placeholder = 'Select facilities', id }: FacilityMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  // Known facilities plus any already chosen, once each (case-insensitive).
  const options = useMemo(() => {
    const unique: string[] = [];
    [...facilities, ...value].forEach((f) => {
      const name = f.trim();
      if (name && !unique.some((u) => sameFacility(u, name))) unique.push(name);
    });
    return unique.sort((a, b) => a.localeCompare(b)).map((f) => ({ value: f, label: f }));
  }, [facilities, value]);

  const isSelected = (facility: string) => value.some((v) => sameFacility(v, facility));
  const toggle = (facility: string) =>
    onChange(isSelected(facility) ? value.filter((v) => !sameFacility(v, facility)) : [...value, facility]);

  return (
    <div className="space-y-2">
      <Popover modal open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery(''); }}>
        <PopoverTrigger asChild>
          <button id={id} type="button" role="combobox" aria-expanded={open} className={triggerClass}>
            <span className={cn('truncate', value.length === 0 && 'text-muted-foreground')}>
              {value.length === 0 ? placeholder : `${value.length} facilit${value.length === 1 ? 'y' : 'ies'} excluded`}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[16rem] p-0" align="start">
          <OptionList
            options={options}
            query={query}
            setQuery={setQuery}
            isSelected={isSelected}
            onPick={toggle}
            placeholder="Search facilities..."
            emptyText="No facilities found."
            onCreate={(name) => { toggle(name); setQuery(''); }}
            createLabel={(name) => `Add "${name}"`}
          />
        </PopoverContent>
      </Popover>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((facility) => (
            <Badge key={facility} variant="secondary" className="gap-1 pr-1">
              {facility}
              <button
                type="button"
                onClick={() => toggle(facility)}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20"
                aria-label={`Remove ${facility}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
