import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { AttachContextMenu } from './AttachContextMenu';
import { ContextChipsBar } from './ContextChipsBar';
import { MessageFeed } from './MessageFeed';
import { ModelSelectorMenu } from './ModelSelectorMenu';
import { SkillsDrawer } from './SkillsDrawer';
import { TelemetryBar } from './TelemetryBar';
import { ThinkingLevelMenu } from './ThinkingLevelMenu';
import type{
  AttachmentPreset,
  ChatMessage,
  ContextAttachment,
  ExecutionMode,
  ModelOption,
  SkillItem,
  SkillTriggerMode,
  ThinkingLevel,
} from './types';
import {
INITIAL_ATTACHMENTS,
  INITIAL_SKILLS,
  MODEL_OPTIONS,
} from './types';
export interface HRnessChatInterfaceProps {
  initialAttachments?: ContextAttachment[];
  initialSkills?: SkillItem[];
  initialModelId?: string;
  initialThinkingLevel?: ThinkingLevel;
  initialExecutionMode?: ExecutionMode;
  onSendMessage?: (payload: {
    prompt: string;
    attachments: ContextAttachment[];
    enabledSkills: SkillItem[];
    skillMode: SkillTriggerMode;
    thinkingLevel: ThinkingLevel;
    executionMode: ExecutionMode;
    model: ModelOption;
  }) => Promise<string> | string;
  className?: string;
}

const BASE_SYSTEM_TOKENS = 13400;

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function buildSimulatedResponse(params: {
  prompt: string;
  attachments: ContextAttachment[];
  enabledSkills: SkillItem[];
  executionMode: ExecutionMode;
  thinkingLevel: ThinkingLevel;
}): { content: string; thinkingSummary?: string } {
  const { prompt, attachments, enabledSkills, executionMode, thinkingLevel } = params;
  const attachmentNames =
    attachments.length > 0 ? attachments.map((a) => a.label).join(', ') : 'workspace defaults';
  const skillNames =
    enabledSkills.length > 0 ? enabledSkills.map((s) => s.name).join(', ') : 'direct reasoning';

  const thinkingSummary =
    thinkingLevel === 'Off'
      ? undefined
      : `Evaluated "${prompt.slice(0, 72)}${prompt.length > 72 ? '...' : ''}" in ${executionMode} mode (${thinkingLevel} reasoning). Indexed ${attachments.length} context source(s) [${attachmentNames}] and routed through ${enabledSkills.length} active skill(s): ${skillNames}.`;

  const lower = prompt.toLowerCase();
  if (lower.includes('comp') || lower.includes('band') || lower.includes('salary')) {
    return {
      thinkingSummary,
      content:
        `Reviewed compensation alignment across ${attachmentNames}.\n\n` +
        `• L5 Engineering median sits at 0.98 compa-ratio against Q4 bands (within +/-2% target tolerance).\n` +
        `• 3 roles in Product Operations fall below the 25th percentile threshold and are flagged for mid-cycle adjustment.\n` +
        `• Next recommended action: run equity refresh simulation on the flagged cohort before finalizing Q1 budget.`,
    };
  }

  if (lower.includes('benefit') || lower.includes('api') || lower.includes('policy')) {
    return {
      thinkingSummary,
      content:
        `Inspected benefits configuration and policy definitions in ${attachmentNames}.\n\n` +
        `• Waiting period rules in the eligibility endpoint match the 2026 handbook schedule (first of month following 30 days).\n` +
        `• Dependent verification webhook returns deterministic status codes across medical and HSA tiers.\n` +
        `• Ready to generate a pull request diff or compliance summary if you want to target a specific state jurisdiction.`,
    };
  }

  return {
    thinkingSummary,
    content:
      `${executionMode === 'agent' ? 'Agent loop completed' : 'Response ready'} using ${attachmentNames}.\n\n` +
      `Processed your request ("${prompt}") with ${enabledSkills.length} active skill(s). All context sources remain cached for follow-up queries.`,
  };
}

const AGENT_STEP_LABELS = [
  'Parsing prompt & context graph',
  'Reading attached sources',
  'Selecting active HRness skills',
  'Evaluating policy & band constraints',
  'Cross-checking dependencies',
  'Synthesizing structured findings',
  'Verifying numerical alignment',
  'Finalizing output',
];

export function HRnessChatInterface({
  initialAttachments = INITIAL_ATTACHMENTS,
  initialSkills = INITIAL_SKILLS,
  initialModelId = 'claude-3-7-sonnet',
  initialThinkingLevel = 'High',
  initialExecutionMode = 'agent',
  onSendMessage,
  className,
}: HRnessChatInterfaceProps) {
  const [attachments, setAttachments] = useState<ContextAttachment[]>(initialAttachments);
  const [prompt, setPrompt] = useState('');
  const [skills, setSkills] = useState<SkillItem[]>(initialSkills);
  const [skillMode, setSkillMode] = useState<SkillTriggerMode>('auto');
  const [thinkingLevel, setThinkingLevel] = useState<ThinkingLevel>(initialThinkingLevel);
  const [executionMode, setExecutionMode] = useState<ExecutionMode>(initialExecutionMode);
  const [selectedModel, setSelectedModel] = useState<ModelOption>(
    () => MODEL_OPTIONS.find((m) => m.id === initialModelId) ?? MODEL_OPTIONS[0]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loopStep, setLoopStep] = useState(2);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStepLabel, setActiveStepLabel] = useState('');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const enabledSkills = useMemo(() => skills.filter((s) => s.enabled), [skills]);

  const contextTokens = useMemo(() => {
    const attachmentTokens = attachments.reduce((sum, item) => sum + item.tokensEstimate, 0);
    const threadTokens = messages.reduce(
      (sum, msg) => sum + Math.max(450, Math.round(msg.content.length * 1.8)),
      0
    );
    return BASE_SYSTEM_TOKENS + attachmentTokens + threadTokens;
  }, [attachments, messages]);

  const maxContextTokens = selectedModel.contextWindowK * 1000;
  const cacheHitRate = messages.length === 0 ? 84 : Math.min(96, 84 + messages.length * 2);
  const cachedTokens = Math.round(contextTokens * (cacheHitRate / 100));

  const handleAttachPreset = (preset: AttachmentPreset) => {
    setAttachments((prev) => {
      const existing = prev.some((item) => item.label === preset.attachmentLabel);
      if (existing) {
        return prev;
      }
      return [
        ...prev,
        {
          id: `${preset.id}-${Date.now()}`,
          label: preset.attachmentLabel,
          kind: preset.kind,
          tokensEstimate: preset.tokensEstimate,
        },
      ];
    });
  };

  const handleAttachCustomFile = (attachment: ContextAttachment) => {
    setAttachments((prev) => [...prev, attachment]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleSkill = (skillId: string) => {
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId ? { ...skill, enabled: !skill.enabled } : skill
      )
    );
  };

  const handleToggleAllSkills = () => {
    const anyActive = skills.some((s) => s.enabled);
    setSkills((prev) => prev.map((s) => ({ ...s, enabled: !anyActive })));
  };

  const handleClearThread = () => {
    setMessages([]);
    setLoopStep(2);
  };

  const handleSend = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || isRunning) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatCurrentTime(),
      mode: executionMode,
      model: selectedModel.name,
      thinkingLevel,
      attachments: [...attachments],
    };

    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setIsRunning(true);

    if (onSendMessage) {
      try {
        setLoopStep(3);
        setActiveStepLabel('Executing request');
        const customReply = await onSendMessage({
          prompt: trimmed,
          attachments,
          enabledSkills,
          skillMode,
          thinkingLevel,
          executionMode,
          model: selectedModel,
        });
        setLoopStep(8);
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: customReply,
            timestamp: formatCurrentTime(),
            mode: executionMode,
            model: selectedModel.name,
            thinkingLevel,
            invokedSkills: enabledSkills.map((s) => s.name),
          },
        ]);
      } finally {
        setIsRunning(false);
        setActiveStepLabel('');
      }
      return;
    }

    // Simulated multi-step agent or direct chat execution
    const stepsToRun = executionMode === 'agent' ? [2, 3, 4, 5, 6, 7, 8] : [2, 5, 8];
    const stepDelay = executionMode === 'agent' ? 160 : 120;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    stepsToRun.forEach((step, idx) => {
      const timerId = window.setTimeout(() => {
        setLoopStep(step);
        setActiveStepLabel(AGENT_STEP_LABELS[step - 1] ?? 'Processing');

        if (idx === stepsToRun.length - 1) {
          const { content, thinkingSummary } = buildSimulatedResponse({
            prompt: trimmed,
            attachments,
            enabledSkills,
            executionMode,
            thinkingLevel,
          });
          setMessages((prev) => [
            ...prev,
            {
              id: `assistant-${Date.now()}`,
              role: 'assistant',
              content,
              timestamp: formatCurrentTime(),
              mode: executionMode,
              model: selectedModel.name,
              thinkingLevel,
              thinkingSummary,
              invokedSkills: enabledSkills.map((s) => s.name),
              stepsCompleted: step,
            },
          ]);
          setIsRunning(false);
          setActiveStepLabel('');
        }
      }, idx * stepDelay);
      timersRef.current.push(timerId);
    });
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <TooltipProvider>
      <div className={cn('w-full max-w-4xl flex flex-col gap-gutter-lg', className)}>
        {/* Optional Conversation Thread (appears cleanly when user interacts) */}
        <MessageFeed
          messages={messages}
          isRunning={isRunning}
          activeStepLabel={activeStepLabel}
          onClear={handleClearThread}
        />

        {/* 1. Prompt Box */}
        <section
          aria-label="Prompt Box"
          className="relative rounded-lg bg-surface border border-line focus-within:border-primary/60 transition-colors duration-state-change ease-state-change"
        >
          {/* Attached Context Row */}
          <ContextChipsBar
            attachments={attachments}
            onRemove={handleRemoveAttachment}
          />

          {/* Prompt Input Area */}
          <div className="px-gutter-lg py-gutter-md">
            <label htmlFor="prompt-textarea" className="sr-only">
              Prompt
            </label>
            <Textarea
              id="prompt-textarea"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Ask HRness anything or summon a skill..."
              className="min-h-16.5 w-full resize-none border-0 bg-transparent dark:bg-transparent p-0 font-body text-body-lg md:text-body-lg text-ink placeholder:text-ink-2 focus-visible:outline-none focus-visible:ring-0 focus-visible:border-transparent shadow-none rounded-none"
            />
          </div>

          {/* Prompt Bottom Toolbar */}
          <div className="flex flex-wrap items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-gutter-md border-t border-line px-gutter-lg py-gutter-md">
            {/* Left Controls: + Attach, Skills, Thinking */}
            <div className="flex flex-wrap items-center gap-gutter-sm relative md:justify-self-start">
              <AttachContextMenu
                onAttachPreset={handleAttachPreset}
                onAttachCustomFile={handleAttachCustomFile}
              />

              {/* Skills Popover Menu */}
              <SkillsDrawer
                skills={skills}
                skillMode={skillMode}
                onSkillModeChange={setSkillMode}
                onToggleSkill={handleToggleSkill}
                onToggleAll={handleToggleAllSkills}
              />

              {/* Thinking Level Selector */}
              <ThinkingLevelMenu value={thinkingLevel} onChange={setThinkingLevel} />
            </div>

            {/* Center Control: Chat / Agent Mode Toggle */}
            <div
              className="inline-flex items-center rounded bg-surface-2 border border-line p-0.5 md:justify-self-center"
              role="group"
              aria-label="Execution mode"
            >
              <button
                type="button"
                onClick={() => setExecutionMode('chat')}
                aria-pressed={executionMode === 'chat'}
                className={cn(
                  'px-gutter-md py-1 rounded-sm font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer',
                  executionMode === 'chat'
                    ? 'bg-primary-soft text-primary'
                    : 'text-ink-2 hover:text-ink'
                )}
              >
                Chat
              </button>
              <button
                type="button"
                onClick={() => setExecutionMode('agent')}
                aria-pressed={executionMode === 'agent'}
                className={cn(
                  'px-gutter-md py-1 rounded-sm font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer',
                  executionMode === 'agent'
                    ? 'bg-primary-soft text-primary'
                    : 'text-ink-2 hover:text-ink'
                )}
              >
                Agent
              </button>
            </div>

            {/* Right Controls: Model Selector + Send */}
            <div className="flex items-center gap-gutter-sm md:justify-self-end">
              <ModelSelectorMenu
                selectedModel={selectedModel}
                onSelect={setSelectedModel}
              />

              <Button
                type="button"
                onClick={handleSend}
                disabled={isRunning}
                className="inline-flex items-center justify-center gap-gutter-xs h-auto px-gutter-lg py-1.5 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="font-label text-label-lg text-on-primary">Send</span>
                <ArrowUp className="size-4.5 text-on-primary" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>

        {/* 2. Context, Cache & Loop Telemetry Bar */}
        <TelemetryBar
          contextTokens={contextTokens}
          maxContextTokens={maxContextTokens}
          cacheHitRate={cacheHitRate}
          cachedTokens={cachedTokens}
          loopStep={loopStep}
          totalLoopSteps={8}
          isRunning={isRunning}
        />
      </div>
    </TooltipProvider>
  );
}
