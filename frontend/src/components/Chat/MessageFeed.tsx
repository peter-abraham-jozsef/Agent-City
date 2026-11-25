import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from './types';

interface MessageFeedProps {
  messages: ChatMessage[];
  isRunning: boolean;
  activeStepLabel: string;
  onClear: () => void;
}

function ThinkingTrace({
  thinkingLevel,
  summary,
}: {
  thinkingLevel: string;
  summary: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-gutter-sm rounded-sm bg-surface-2/70 border border-line">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm text-left font-mono text-mono-sm text-ink-2 hover:text-ink transition-colors cursor-pointer"
      >
        <span>Reasoning · {thinkingLevel}</span>
        {expanded ? (
          <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        )}
      </button>
      {expanded && (
        <div className="px-gutter-md pb-gutter-sm pt-1 border-t border-line font-body text-body-sm text-ink-2 leading-relaxed">
          {summary}
        </div>
      )}
    </div>
  );
}

export function MessageFeed({
  messages,
  isRunning,
  activeStepLabel,
  onClear,
}: MessageFeedProps) {
  if (messages.length === 0 && !isRunning) {
    return null;
  }

  return (
    <section
      aria-label="Conversation thread"
      className="rounded-lg bg-surface border border-line overflow-hidden animate-in fade-in-0 duration-surface-enter"
    >
      <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm border-b border-line">
        <div className="flex items-center gap-gutter-sm">
          <span className="font-label text-label-md text-ink">Session thread</span>
          <span className="text-ink-2/60" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-mono-sm text-ink-2 tabular-nums">
            {messages.length} {messages.length === 1 ? 'message' : 'messages'}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          disabled={isRunning}
          className="h-7 px-gutter-sm text-ink-2 hover:text-ink hover:bg-surface-2 font-label text-label-md gap-1.5 cursor-pointer"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>New thread</span>
        </Button>
      </div>

      <ScrollArea className="max-h-[380px]">
        <div className="divide-y divide-line">
          {messages.map((msg) => (
            <article key={msg.id} className="px-gutter-lg py-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-xs">
                <div className="flex items-center gap-gutter-sm text-mono-sm font-mono">
                  <span className={msg.role === 'user' ? 'text-ink' : 'text-primary'}>
                    {msg.role === 'user' ? 'You' : 'HRness'}
                  </span>
                  <span className="text-ink-2/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-ink-2">{msg.model}</span>
                  <span className="text-ink-2/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-ink-2 capitalize">{msg.mode}</span>
                </div>
                <span className="font-mono text-mono-sm text-ink-2 tabular-nums">
                  {msg.timestamp}
                </span>
              </div>

              {msg.role === 'assistant' && msg.thinkingSummary && msg.thinkingLevel !== 'Off' && (
                <ThinkingTrace
                  thinkingLevel={msg.thinkingLevel}
                  summary={msg.thinkingSummary}
                />
              )}

              <div className="font-body text-body-md text-ink whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </div>

              {msg.attachments && msg.attachments.length > 0 && (
                <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-sm font-mono text-mono-sm text-ink-2">
                  <span>Context:</span>
                  {msg.attachments.map((att, index) => (
                    <span key={att.id}>
                      {att.label}
                      {index < msg.attachments!.length - 1 ? ' · ' : ''}
                    </span>
                  ))}
                </div>
              )}

              {msg.invokedSkills && msg.invokedSkills.length > 0 && (
                <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-sm font-mono text-mono-sm text-ink-2">
                  <span>Skills used:</span>
                  <span>{msg.invokedSkills.join(' · ')}</span>
                </div>
              )}
            </article>
          ))}

          {isRunning && (
            <div className="px-gutter-lg py-gutter-md">
              <div className="flex items-center gap-gutter-sm font-mono text-mono-sm text-primary">
                <span>HRness running</span>
                <span className="text-ink-2/60" aria-hidden="true">
                  ·
                </span>
                <span className="text-ink-2">{activeStepLabel}</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </section>
  );
}
