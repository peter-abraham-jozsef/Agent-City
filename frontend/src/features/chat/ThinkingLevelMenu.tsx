import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { THINKING_OPTIONS } from './types';
import type{ ThinkingLevel } from './types';
interface ThinkingLevelMenuProps {
  value: ThinkingLevel;
  onChange: (level: ThinkingLevel) => void;
}

export function ThinkingLevelMenu({ value, onChange }: ThinkingLevelMenuProps) {
  const isOff = value === 'Off';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        className={cn(
          'inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-sm border font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer',
          isOff
            ? 'bg-surface-2 text-ink-2 border-line hover:text-ink'
            : 'bg-primary-soft text-primary border-primary/30 hover:bg-primary-soft/80'
        )}
      >
        <span className={cn('font-label text-label-md', isOff ? 'text-ink-2' : 'text-primary')}>
          Thinking
        </span>
        <span className="font-mono text-mono-sm text-ink">{value}</span>
        <ChevronDown
          className={cn('size-4', isOff ? 'text-ink-2' : 'text-primary')}
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-48 rounded-md bg-surface border border-line p-gutter-xs text-ink shadow-lg ring-0"
      >
        {THINKING_OPTIONS.map((opt) => {
          const active = opt.level === value;
          return (
            <DropdownMenuItem
              key={opt.level}
              onClick={() => onChange(opt.level)}
              className="flex items-center justify-between px-gutter-sm py-gutter-sm rounded-sm focus:bg-surface-2 focus:text-ink cursor-pointer"
            >
              <div className="flex flex-col">
                <span className="font-label text-label-md text-ink">{opt.level}</span>
                <span className="font-mono text-mono-sm text-ink-2">{opt.description}</span>
              </div>
              {active && <Check className="size-4.5 text-primary shrink-0" aria-hidden="true" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
