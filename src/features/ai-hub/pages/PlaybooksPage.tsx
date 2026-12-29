import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Layers, RotateCcw } from 'lucide-react';
import type { PlaybookItem, PromptItem, ToolItem } from '../types';
import { formatIndex } from '../utils/uiMeta';

interface PlaybooksPageProps {
  playbooks: PlaybookItem[];
  tools: ToolItem[];
  prompts: PromptItem[];
  progress: Record<string, number[]>;
  initialPlaybookId?: string | null;
  onClearInitialPlaybook: () => void;
  onToggleStep: (playbookId: string, stepIndex: number) => void;
  onResetPlaybook: (playbookId: string) => void;
  onOpenPrompt: (prompt: PromptItem) => void;
}

export const PlaybooksPage: React.FC<PlaybooksPageProps> = ({
  playbooks,
  tools,
  prompts,
  progress,
  initialPlaybookId,
  onClearInitialPlaybook,
  onToggleStep,
  onResetPlaybook,
  onOpenPrompt,
}) => {
  const [activeId, setActiveId] = useState<string>(playbooks[0]?.id || '');

  useEffect(() => {
    if (initialPlaybookId) {
      setActiveId(initialPlaybookId);
      onClearInitialPlaybook();
    } else if (!playbooks.some((pb) => pb.id === activeId) && playbooks[0]) {
      setActiveId(playbooks[0].id);
    }
  }, [initialPlaybookId, playbooks, activeId, onClearInitialPlaybook]);

  const toolMap = useMemo(() => {
    const m: Record<string, ToolItem> = {};
    tools.forEach((t) => (m[t.id] = t));
    return m;
  }, [tools]);

  const promptMap = useMemo(() => {
    const m: Record<string, PromptItem> = {};
    prompts.forEach((p) => (m[p.id] = p));
    return m;
  }, [prompts]);

  const activePlaybook = playbooks.find((pb) => pb.id === activeId) || playbooks[0];
  const doneIndices = activePlaybook ? progress[activePlaybook.id] || [] : [];
  const totalSteps = activePlaybook?.steps.length || 1;
  const pct = Math.round((doneIndices.length / totalSteps) * 100);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="pb-3.5 sm:pb-4 space-y-1" style={{ borderBottom: '1px solid var(--ink)' }}>
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          <span>03 / QUY TRÌNH HỌC THỰC CHIẾN</span>
        </div>
        <h1
          className="font-display font-bold text-xl sm:text-3xl tracking-[-0.025em]"
          style={{ color: 'var(--ink)' }}
        >
          Kết hợp nhiều công cụ AI theo từng kịch bản ôn thi
        </h1>
        <p className="hidden sm:block text-[13.5px]" style={{ color: 'var(--ink-soft)' }}>
          Đi theo từng bước đánh số, tích tiến độ ngay trên trình duyệt và mở thẳng Prompt mẫu tương ứng.
        </p>
      </div>

      {/* MOBILE Horizontal Snap-Scroll Picker (< lg) */}
      <div
        className="lg:hidden flex flex-nowrap overflow-x-auto snap-x snap-mandatory no-scrollbar"
        style={{
          borderTop: '1px solid var(--ink)',
          borderLeft: '1px solid var(--rule-strong)',
          background: 'var(--surface-base)',
        }}
      >
        {playbooks.map((pb, idx) => {
          const done = (progress[pb.id] || []).length;
          const total = pb.steps.length || 1;
          const pbPct = Math.round((done / total) * 100);
          const selected = pb.id === activePlaybook?.id;

          return (
            <button
              key={pb.id}
              type="button"
              onClick={() => setActiveId(pb.id)}
              className="relative w-[248px] shrink-0 snap-start text-left p-4 cursor-pointer flex flex-col justify-between gap-2"
              style={{
                borderRight: '1px solid var(--rule-strong)',
                borderBottom: '1px solid var(--rule-strong)',
                background: selected ? 'var(--surface-elevated)' : 'var(--surface-base)',
              }}
            >
              {selected && (
                <span className="absolute top-0 inset-x-0 h-[3px]" style={{ background: 'var(--accent)' }} />
              )}
              <div className="flex items-center justify-between gap-2 mono text-[10px] uppercase">
                <span className="font-bold" style={{ color: selected ? 'var(--accent)' : 'var(--ink-muted)' }}>
                  PB-{formatIndex(idx)} · {pb.duration}
                </span>
                <span style={{ color: 'var(--ink-muted)' }}>
                  {done}/{pb.steps.length}
                </span>
              </div>
              <div className="font-display font-bold text-[13.5px] leading-snug line-clamp-2" style={{ color: 'var(--ink)' }}>
                {pb.title}
              </div>
              <div className="h-[2px] w-full" style={{ background: 'var(--rule)' }}>
                <div
                  className="h-full"
                  style={{ width: `${pbPct}%`, background: pbPct === 100 ? '#137A58' : 'var(--accent)' }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split-Pane (Desktop) / Active Dossier (Mobile) */}
      <div className="swiss-grid grid grid-cols-1 lg:grid-cols-12">
        {/* Desktop Left Index List */}
        <div className="hidden lg:block swiss-cell lg:col-span-5" style={{ background: 'var(--surface-base)' }}>
          {playbooks.map((pb, idx) => {
            const done = (progress[pb.id] || []).length;
            const total = pb.steps.length || 1;
            const pbPct = Math.round((done / total) * 100);
            const selected = pb.id === activePlaybook?.id;

            return (
              <button
                key={pb.id}
                type="button"
                onClick={() => setActiveId(pb.id)}
                className="relative w-full text-left p-5 cursor-pointer space-y-2.5"
                style={{
                  borderBottom: '1px solid var(--rule)',
                  background: selected ? 'var(--surface-elevated)' : 'transparent',
                }}
              >
                {selected && (
                  <span
                    className="absolute inset-y-0 left-0 w-[3px]"
                    style={{ background: 'var(--accent)' }}
                  />
                )}
                <div className="flex items-center justify-between gap-2 mono text-[10.5px] uppercase tracking-[0.06em]">
                  <span className="font-bold" style={{ color: selected ? 'var(--accent)' : 'var(--ink-muted)' }}>
                    PB-{formatIndex(idx)} · {pb.duration}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }}>
                    {done}/{pb.steps.length} ({pbPct}%)
                  </span>
                </div>

                <div className="font-display font-bold text-[15px] leading-snug" style={{ color: 'var(--ink)' }}>
                  {pb.title}
                </div>

                <p className="text-[12.5px] leading-relaxed line-clamp-2" style={{ color: 'var(--ink-soft)' }}>
                  {pb.goal}
                </p>

                <div className="h-[2px] w-full" style={{ background: 'var(--rule)' }}>
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${pbPct}%`,
                      background: pbPct === 100 ? '#137A58' : 'var(--accent)',
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Dossier */}
        {activePlaybook && (
          <div className="swiss-cell lg:col-span-7 relative p-4 sm:p-7 space-y-5">
            <span className="hidden sm:block crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--tr" aria-hidden="true" />

            <div className="space-y-3 pb-4" style={{ borderBottom: '1px solid var(--ink)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2 mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.06em]">
                <span style={{ color: 'var(--ink-muted)' }}>
                  {activePlaybook.duration} · {activePlaybook.subjects.join(', ')}
                </span>
                {doneIndices.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onResetPlaybook(activePlaybook.id)}
                    className="inline-flex items-center gap-1 cursor-pointer font-semibold"
                    style={{ color: 'var(--accent)' }}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Đặt lại</span>
                  </button>
                )}
              </div>

              <h2 className="font-display font-bold text-lg sm:text-2xl leading-snug" style={{ color: 'var(--ink)' }}>
                {activePlaybook.title}
              </h2>

              <div
                className="p-3 text-[12.5px] sm:text-[13px] leading-relaxed"
                style={{
                  borderLeft: '2px solid #137A58',
                  background: 'var(--surface-alt)',
                  color: 'var(--ink-soft)',
                }}
              >
                <span className="mono text-[10px] font-bold uppercase block mb-0.5" style={{ color: '#137A58' }}>
                  Mục tiêu đầu ra
                </span>
                {activePlaybook.goal}
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between mono text-[10.5px] uppercase">
                  <span style={{ color: 'var(--ink-muted)' }}>Tiến độ quy trình</span>
                  <span className="font-bold" style={{ color: pct === 100 ? '#137A58' : 'var(--ink)' }}>
                    {pct}% — {doneIndices.length}/{activePlaybook.steps.length} bước
                  </span>
                </div>
                <div className="h-[3px] w-full" style={{ background: 'var(--rule)' }}>
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      background: pct === 100 ? '#137A58' : 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Numbered Step Rows */}
            <div style={{ borderTop: '1px solid var(--rule)' }}>
              {activePlaybook.steps.map((step, idx) => {
                const isDone = doneIndices.includes(idx);
                const tool = step.tool_id ? toolMap[step.tool_id] : undefined;
                const prompt = step.prompt_id ? promptMap[step.prompt_id] : undefined;

                return (
                  <div
                    key={idx}
                    className="py-3.5 sm:py-4 flex items-start gap-1.5 sm:gap-3"
                    style={{
                      borderBottom: '1px solid var(--rule)',
                      background: isDone ? 'var(--surface-alt)' : 'transparent',
                      paddingInline: isDone ? '8px' : '0',
                    }}
                  >
                    {/* Generous 44x44 tap target wrapping crisp 20x20 square */}
                    <button
                      type="button"
                      onClick={() => onToggleStep(activePlaybook.id, idx)}
                      aria-label={isDone ? 'Bỏ đánh dấu bước này' : 'Đánh dấu hoàn thành'}
                      className="w-10 h-10 -ml-2 -mt-1.5 shrink-0 flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className="w-5 h-5 flex items-center justify-center"
                        style={{
                          border: `1px solid ${isDone ? '#137A58' : 'var(--ink)'}`,
                          background: isDone ? '#137A58' : 'transparent',
                          color: '#FAF7F0',
                        }}
                      >
                        {isDone && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>

                    <div className="flex-1 min-w-0 space-y-2.5 pt-0.5">
                      <div>
                        <div
                          onClick={() => onToggleStep(activePlaybook.id, idx)}
                          className="font-display font-bold text-[14px] sm:text-[14.5px] cursor-pointer flex items-baseline gap-2"
                          style={{
                            color: isDone ? 'var(--ink-muted)' : 'var(--ink)',
                            textDecoration: isDone ? 'line-through' : 'none',
                          }}
                        >
                          <span className="mono text-[11px] shrink-0" style={{ color: 'var(--accent)' }}>
                            {formatIndex(idx)}
                          </span>
                          <span>{step.title}</span>
                        </div>
                        <p className="text-[12.5px] sm:text-[13px] leading-relaxed mt-1" style={{ color: 'var(--ink-soft)' }}>
                          {step.instruction}
                        </p>
                      </div>

                      {(tool || prompt) && (
                        <div className="flex flex-wrap items-center gap-2">
                          {prompt && (
                            <button
                              type="button"
                              onClick={() => onOpenPrompt(prompt)}
                              className="btn btn--primary !min-h-[40px] !py-1.5 !px-3 flex-1 sm:flex-initial"
                            >
                              <Layers className="w-3.5 h-3.5" />
                              <span>Dùng Prompt</span>
                            </button>
                          )}
                          {tool && (
                            <a
                              href={tool.url}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn--outline !min-h-[40px] !py-1.5 !px-3 flex-1 sm:flex-initial"
                            >
                              <span>{tool.name.replace('Google ', '').replace(' (Magic Media)', '')}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
