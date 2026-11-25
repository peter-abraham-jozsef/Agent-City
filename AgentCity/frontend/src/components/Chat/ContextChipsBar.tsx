import { FileText, FolderOpen, GitCommitHorizontal, Image as ImageIcon, X } from 'lucide-react';
import { ContextAttachment, ContextAttachmentKind } from './types';

interface ContextChipsBarProps {
  attachments: ContextAttachment[];
  onRemove: (id: string) => void;
}

function AttachmentIcon({ kind }: { kind: ContextAttachmentKind }) {
  switch (kind) {
    case 'git':
      return <GitCommitHorizontal className="size-[15px] text-tertiary shrink-0" aria-hidden="true" />;
    case 'file':
      return <FileText className="size-[15px] text-primary shrink-0" aria-hidden="true" />;
    case 'folder':
      return <FolderOpen className="size-[15px] text-warning shrink-0" aria-hidden="true" />;
    case 'image':
      return <ImageIcon className="size-[15px] text-success shrink-0" aria-hidden="true" />;
  }
}

export function ContextChipsBar({ attachments, onRemove }: ContextChipsBarProps) {
  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-gutter-sm px-gutter-lg pt-gutter-md">
      {attachments.map((item) => (
        <span
          key={item.id}
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-sm bg-surface-2 text-ink border border-line"
        >
          <AttachmentIcon kind={item.kind} />
          <span className="font-mono text-mono-sm text-ink">{item.label}</span>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.label}`}
            className="inline-flex items-center justify-center rounded-sm text-ink-2 hover:text-ink transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="size-[15px]" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
}
