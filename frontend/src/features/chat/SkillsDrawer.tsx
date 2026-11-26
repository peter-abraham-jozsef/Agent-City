import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import type{ SkillItem, SkillTriggerMode } from './types';

interface SkillsDrawerProps {
  skills: SkillItem[];
  skillMode: SkillTriggerMode;
  onSkillModeChange: (mode: SkillTriggerMode) => void;
  onToggleSkill: (skillId: string) => void;
  onToggleAll: () => void;
}

export function SkillsDrawer({
  skills,
  skillMode,
  onSkillModeChange,
  onToggleSkill,
  onToggleAll,
}: SkillsDrawerProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCount = useMemo(
    () => skills.filter((s) => s.enabled).length,
    [skills]
  );

  const filteredSkills = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return skills;
    return skills.filter(
      (skill) =>
        skill.name.toLowerCase().includes(query) ||
        skill.description.toLowerCase().includes(query) ||
        skill.category.toLowerCase().includes(query)
    );
  }, [skills, searchQuery]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id="skills-toggle-btn"
        type="button"
        aria-pressed={open}
        className={cn(
          'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 rounded-sm border font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer',
          open || activeCount > 0
            ? 'bg-primary-soft text-primary border-primary/30 hover:bg-primary-soft/80'
            : 'bg-surface-2 text-ink-2 border-line hover:text-ink'
        )}
      >
        <span className="font-label text-label-md">Skills</span>
        <span
          id="skills-badge-count"
          className={cn(
            'ml-0.5 px-1.5 py-0.5 rounded-full bg-surface font-mono text-mono-sm tabular-nums leading-none',
            open || activeCount > 0 ? 'text-primary' : 'text-ink-2'
          )}
        >
          {activeCount}
        </span>
      </PopoverTrigger>

      <PopoverContent
        id="skills-panel"
        side="top"
        align="start"
        sideOffset={8}
        aria-label="HRness Skills"
        className="w-[min(92vw,440px)] p-0 gap-0 rounded-md bg-surface border border-line text-ink shadow-xl ring-0 overflow-hidden"
      >
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md border-b border-line">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <h2 className="font-headline text-headline-sm text-ink whitespace-nowrap">
              Skills
            </h2>
            <span
              id="active-skills-summary"
              className="font-mono text-mono-sm text-ink-2 tabular-nums whitespace-nowrap"
            >
              {activeCount} / {skills.length} enabled
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm">
            {/* Auto / Manual Skill Mode Toggle */}
            <div
              className="inline-flex items-center rounded bg-surface-2 border border-line p-0.5"
              role="group"
              aria-label="Skill invocation mode"
            >
              <button
                type="button"
                onClick={() => onSkillModeChange('auto')}
                aria-pressed={skillMode === 'auto'}
                className={cn(
                  'px-gutter-sm py-1 rounded-sm font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer',
                  skillMode === 'auto'
                    ? 'bg-primary-soft text-primary'
                    : 'text-ink-2 hover:text-ink'
                )}
              >
                Auto
              </button>
              <button
                type="button"
                onClick={() => onSkillModeChange('manual')}
                aria-pressed={skillMode === 'manual'}
                className={cn(
                  'px-gutter-sm py-1 rounded-sm font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer',
                  skillMode === 'manual'
                    ? 'bg-primary-soft text-primary'
                    : 'text-ink-2 hover:text-ink'
                )}
              >
                Manual
              </button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggleAll}
              className="h-7 px-gutter-sm rounded-sm bg-surface-2 border-line text-ink-2 hover:text-ink hover:bg-surface-2/80 font-label text-label-md whitespace-nowrap cursor-pointer"
            >
              <span id="disable-all-label">
                {activeCount > 0 ? 'Disable all' : 'Enable all'}
              </span>
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-gutter-lg py-gutter-sm border-b border-line bg-background/40">
          <div className="relative flex items-center">
            <Search
              className="size-4 text-ink-2 absolute left-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              id="skill-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter skills by name or domain..."
              aria-label="Filter skills"
              className="h-8 pl-8 pr-8 rounded-sm bg-surface-2 border-line text-body-sm text-ink placeholder:text-ink-2 focus-visible:border-primary/60 focus-visible:ring-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear skill search"
                className="absolute right-2 text-ink-2 hover:text-ink transition-colors cursor-pointer"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Skills List */}
        <ScrollArea className="max-h-72">
          {filteredSkills.length === 0 ? (
            <div
              id="skills-empty"
              className="flex flex-col items-center justify-center gap-gutter-sm py-8 px-gutter-lg text-center"
            >
              <p className="font-body text-body-sm text-ink-2">
                No skills match &ldquo;{searchQuery}&rdquo;.
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSearchQuery('')}
                className="text-primary hover:text-primary hover:bg-primary-soft/50 font-label text-label-md cursor-pointer"
              >
                Reset filter
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filteredSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="skill-row flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md hover:bg-surface-2/40 transition-colors duration-state-change"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-gutter-sm">
                      <span
                        className={cn(
                          'font-label text-label-md truncate transition-colors duration-state-change',
                          skill.enabled ? 'text-ink' : 'text-ink-2'
                        )}
                      >
                        {skill.name}
                      </span>
                      <span className="text-ink-2/60" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-mono-sm text-ink-2 whitespace-nowrap">
                        {skill.category}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-ink-2 truncate">
                      {skill.description}
                    </p>
                  </div>

                  <Switch
                    checked={skill.enabled}
                    onCheckedChange={() => onToggleSkill(skill.id)}
                    aria-label={`Toggle ${skill.name}`}
                    className="shrink-0 data-checked:bg-primary data-unchecked:bg-surface-2 border border-line data-checked:border-primary cursor-pointer"
                  />
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
