import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MODEL_OPTIONS} from './types';
import type {ModelOption} from './types'
interface ModelSelectorMenuProps {
  selectedModel: ModelOption;
  onSelect: (model: ModelOption) => void;
}

export function ModelSelectorMenu({ selectedModel, onSelect }: ModelSelectorMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded bg-surface-2 text-ink border border-line font-label text-label-md transition-colors duration-state-change ease-state-change hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="font-label text-label-md text-ink">{selectedModel.name}</span>
        <ChevronDown className="size-4.5 text-ink-2" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="end"
        sideOffset={8}
        className="w-64 rounded-md bg-surface border border-line p-gutter-xs text-ink shadow-lg ring-0"
      >
        {MODEL_OPTIONS.map((model) => {
          const active = model.id === selectedModel.id;
          return (
            <DropdownMenuItem
              key={model.id}
              onClick={() => onSelect(model)}
              className="flex items-center justify-between px-gutter-sm py-gutter-sm rounded-sm focus:bg-surface-2 focus:text-ink cursor-pointer"
            >
              <div className="flex flex-col">
                <span className="font-label text-label-md text-ink">{model.name}</span>
                <span className="font-mono text-mono-sm text-ink-2">{model.meta}</span>
              </div>
              {active && <Check className="size-4.5 text-primary shrink-0" aria-hidden="true" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
