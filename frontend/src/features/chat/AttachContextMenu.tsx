import { useRef } from 'react';
import { FileUp, FolderOpen, Image as ImageIcon, Plus, GitBranch, Upload } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type{AttachmentPreset, ContextAttachment, ContextAttachmentKind } from '../chat/types';
import {ATTACHMENT_PRESETS} from '../chat/types';
interface AttachContextMenuProps {
  onAttachPreset: (preset: AttachmentPreset) => void;
  onAttachCustomFile: (attachment: ContextAttachment) => void;
}

function PresetIcon({ kind }: { kind: ContextAttachmentKind }) {
  switch (kind) {
    case 'file':
      return <FileUp className="size-4.5 text-primary shrink-0" aria-hidden="true" />;
    case 'folder':
      return <FolderOpen className="size-4.5 text-warning shrink-0" aria-hidden="true" />;
    case 'image':
      return <ImageIcon className="size-4.5 text-success shrink-0" aria-hidden="true" />;
    case 'git':
      return <GitBranch className="size-4.5 text-tertiary shrink-0" aria-hidden="true" />;
  }
}

export function AttachContextMenu({ onAttachPreset, onAttachCustomFile }: AttachContextMenuProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLocalFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    onAttachCustomFile({
      id: `local-${Date.now()}-${file.name}`,
      label: file.name,
      kind: isImage ? 'image' : 'file',
      tokensEstimate: Math.max(1200, Math.min(28000, Math.round(file.size / 4))),
    });
    event.target.value = '';
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleLocalFileChange}
        aria-hidden="true"
      />
      <DropdownMenu>
        <DropdownMenuTrigger
          type="button"
          aria-label="Add files, folders, images, or git repo"
          className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-2 text-ink-2 border border-line transition-colors duration-state-change ease-state-change hover:text-ink hover:bg-primary-soft hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <Plus className="size-5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="top"
          align="start"
          sideOffset={8}
          className="w-56 rounded-md bg-surface border border-line p-gutter-xs text-ink shadow-lg ring-0"
        >
          {ATTACHMENT_PRESETS.map((preset) => (
            <DropdownMenuItem
              key={preset.id}
              onClick={() => onAttachPreset(preset)}
              className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded-sm font-body text-body-sm text-ink focus:bg-surface-2 focus:text-ink cursor-pointer"
            >
              <PresetIcon kind={preset.kind} />
              <span className="flex-1 truncate">{preset.menuLabel}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator className="my-1 bg-line" />
          <DropdownMenuItem
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded-sm font-body text-body-sm text-ink-2 focus:bg-surface-2 focus:text-ink cursor-pointer"
          >
            <Upload className="size-4 text-ink-2 shrink-0" aria-hidden="true" />
            <span>Upload from device</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
