import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TelemetryBarProps {
  contextTokens: number;
  maxContextTokens: number;
  cacheHitRate: number;
  cachedTokens: number;
  loopStep: number;
  totalLoopSteps: number;
  isRunning?: boolean;
}

const CIRCLE_RADIUS = 15;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS; // ~94.2477

function formatTokensK(tokens: number): string {
  const k = tokens / 1000;
  return Number.isInteger(k) || k >= 100 ? `${Math.round(k)}k` : `${k.toFixed(1).replace(/\.0$/, '')}k`;
}

export function TelemetryBar({
  contextTokens,
  maxContextTokens,
  cacheHitRate,
  cachedTokens,
  loopStep,
  totalLoopSteps,
  isRunning = false,
}: TelemetryBarProps) {
  const pct = Math.min(100, Math.max(0, Math.round((contextTokens / maxContextTokens) * 100)));
  const dashOffset = CIRCLE_CIRCUMFERENCE * (1 - pct / 100);
  const steps = Array.from({ length: totalLoopSteps }, (_, idx) => idx + 1);

  return (
    <section
      aria-label="Context and loop telemetry"
      className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line rounded-md bg-surface border border-line"
    >
      {/* Context Usage Circle */}
      <div className="flex items-center gap-gutter-md px-gutter-lg py-gutter-md">
        <div className="relative w-9 h-9 shrink-0 flex items-center justify-center">
          <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
            <circle
              cx="18"
              cy="18"
              r={CIRCLE_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-surface-2"
            />
            <circle
              cx="18"
              cy="18"
              r={CIRCLE_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={CIRCLE_CIRCUMFERENCE.toFixed(2)}
              strokeDashoffset={dashOffset.toFixed(2)}
              strokeLinecap="round"
              className={cn(
                'transition-all duration-surface-enter',
                pct >= 85 ? 'text-warning' : 'text-primary'
              )}
            />
          </svg>
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-label text-label-md text-ink-2">Context</span>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-mono text-mono-md text-ink tabular-nums">{pct}%</span>
            <span className="font-mono text-mono-sm text-ink-2 tabular-nums">
              {formatTokensK(contextTokens)} / {formatTokensK(maxContextTokens)}
            </span>
          </div>
        </div>
      </div>

      {/* Cache Hit Rate */}
      <div className="flex items-center gap-gutter-md px-gutter-lg py-gutter-md">
        <div className="w-9 h-9 rounded bg-surface-2 border border-line flex items-center justify-center text-success shrink-0">
          <RefreshCw
            className={cn('size-5', isRunning && 'animate-spin')}
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-label text-label-md text-ink-2">Cache hit rate</span>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-mono text-mono-md text-success tabular-nums">
              {cacheHitRate}%
            </span>
            <span className="font-mono text-mono-sm text-ink-2 tabular-nums">
              {formatTokensK(cachedTokens)} cached
            </span>
          </div>
        </div>
      </div>

      {/* Loop Steps Progress */}
      <div className="flex flex-col justify-center gap-gutter-sm px-gutter-lg py-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-ink-2">Loop progress</span>
          <span className="font-mono text-mono-sm text-ink tabular-nums">
            Step {loopStep} / {totalLoopSteps}
          </span>
        </div>
        <div
          className="grid grid-cols-8 gap-1"
          role="progressbar"
          aria-label="Loop progress"
          aria-valuemin={1}
          aria-valuemax={totalLoopSteps}
          aria-valuenow={loopStep}
        >
          {steps.map((stepNum) => {
            const isCompleted = stepNum < loopStep;
            const isActive = stepNum === loopStep;
            return (
              <span
                key={stepNum}
                title={
                  isCompleted
                    ? `Step ${stepNum}: Completed`
                    : isActive
                      ? `Step ${stepNum}: Active`
                      : `Step ${stepNum}: Pending`
                }
                className={cn(
                  'h-1.5 rounded-full transition-colors duration-state-change',
                  isCompleted && 'bg-primary',
                  isActive && 'bg-primary ring-2 ring-primary/30',
                  !isCompleted && !isActive && 'bg-surface-2 border border-line'
                )}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
