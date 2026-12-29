import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PlaybookItem, PromptCategory, PromptItem, StudyDeck, TabId, ToolCategory, ToolItem } from '../types';
import { CuttingMatHero } from '../components/CuttingMatHero';
import { formatIndex, TOOL_CATEGORY_META } from '../utils/uiMeta';

interface HomeToolsPageProps {
  tools: ToolItem[];
  prompts: PromptItem[];
  playbooks: PlaybookItem[];
  pinnedPrompts: PromptItem[];
  decks: StudyDeck[];
  onOpenSearch: () => void;
  onJumpToPrompts: (filter: { toolId?: string; category?: PromptCategory }) => void;
  onOpenPrompt: (prompt: PromptItem) => void;
  onSelectTab: (tab: TabId) => void;
  onOpenDeck: (deckId: string) => void;
}

export const HomeToolsPage: React.FC<HomeToolsPageProps> = ({
  tools,
  prompts,
  playbooks,
  pinnedPrompts,
  decks,
  onOpenSearch,
  onJumpToPrompts,
  onOpenPrompt,
  onSelectTab,
  onOpenDeck,
}) => {
  const [selectedCat, setSelectedCat] = useState<'all' | ToolCategory>('all');

  const promptCountByTool = useMemo(() => {
    const map: Record<string, number> = {};
    prompts.forEach((p) => {
      map[p.tool_id] = (map[p.tool_id] || 0) + 1;
    });
    return map;
  }, [prompts]);

  const skillCounts = useMemo(() => {
    const map: Record<PromptCategory, number> = {
      notebooklm: 0,
      pdf: 0,
      outline: 0,
      image: 0,
      exam: 0,
    };
    prompts.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [prompts]);

  const filteredTools = useMemo(() => {
    if (selectedCat === 'all') return tools;
    return tools.filter((t) => t.category === selectedCat);
  }, [tools, selectedCat]);

  const featuredPrompts = useMemo(() => prompts.filter((p) => p.featured).slice(0, 4), [prompts]);

  return (
    <div className="space-y-10">
      {/* 12x7 Calibrated Cutting Mat Hero */}
      <CuttingMatHero
        toolCount={tools.length}
        promptCount={prompts.length}
        playbookCount={playbooks.length}
        skillCounts={skillCounts}
        onOpenSearch={onOpenSearch}
        onSelectTab={onSelectTab}
        onJumpToCategory={(category) => onJumpToPrompts({ category })}
      />

      {/* Section 01: AI Tools Exposed Hairline Grid */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3" style={{ borderBottom: '1px solid var(--ink)' }}>
          <div className="space-y-1">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>01 / DANH MỤC CÔNG CỤ AI MIỄN PHÍ</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em]" style={{ color: 'var(--ink)' }}>
              Chọn đúng công cụ cho từng nhiệm vụ học tập
            </h2>
          </div>

          <div className="flex items-center gap-0 overflow-x-auto no-scrollbar max-w-full" style={{ border: '1px solid var(--rule-strong)' }}>
            {(
              [
                { id: 'all', label: `TẤT CẢ (${tools.length})` },
                { id: 'notebooklm', label: 'NLM' },
                { id: 'pdf', label: 'PDF' },
                { id: 'outline', label: 'OUTLINE' },
                { id: 'image', label: 'IMAGE' },
                { id: 'assistant', label: 'TRỢ LÝ' },
              ] as const
            ).map((tab, idx) => {
              const active = selectedCat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCat(tab.id)}
                  className="px-3 py-1.5 mono text-[10.5px] font-semibold uppercase tracking-[0.06em] whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    borderLeft: idx > 0 ? '1px solid var(--rule)' : undefined,
                    background: active ? 'var(--ink)' : 'var(--surface-elevated)',
                    color: active ? 'var(--ink-inverse)' : 'var(--ink-soft)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="swiss-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool, idx) => {
            const cat = TOOL_CATEGORY_META[tool.category];
            const promptCount = promptCountByTool[tool.id] || 0;
            return (
              <article
                key={tool.id}
                className="swiss-cell flex flex-col justify-between transition-colors hover:bg-[var(--surface-alt)]"
              >
                <div className="p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 pb-2.5" style={{ borderBottom: '1px solid var(--rule)' }}>
                    <span className="inline-flex items-center gap-1.5 mono text-[10.5px] font-semibold uppercase tracking-[0.06em]">
                      <span className="w-2 h-2 shrink-0" style={{ background: cat.pigment }} />
                      <span style={{ color: 'var(--ink-muted)' }}>{formatIndex(idx)}</span>
                      <span style={{ color: 'var(--ink)' }}>{cat.code}</span>
                    </span>
                    <span className="mono text-[10px] uppercase tracking-[0.04em] truncate" style={{ color: '#137A58' }}>
                      ● FREE
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-[17px] tracking-[-0.015em]" style={{ color: 'var(--ink)' }}>
                      {tool.name}
                    </h3>
                    <p className="text-[12.5px] font-medium leading-snug" style={{ color: 'var(--accent)' }}>
                      {tool.tagline}
                    </p>
                  </div>

                  <p className="text-[13px] leading-[1.58]" style={{ color: 'var(--ink-soft)' }}>
                    {tool.description}
                  </p>

                  <div className="mono text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                    GÓI: {tool.free_tier_note}
                  </div>

                  {tool.best_for.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {tool.best_for.map((item) => (
                        <span
                          key={item}
                          className="px-1.5 py-0.5 mono text-[10px]"
                          style={{
                            border: '1px solid var(--rule-strong)',
                            background: 'var(--surface-base)',
                            color: 'var(--ink-soft)',
                          }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className="grid grid-cols-2"
                  style={{ borderTop: '1px solid var(--rule)', background: 'var(--surface-base)' }}
                >
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 px-3 mono text-[10.5px] font-semibold uppercase tracking-[0.05em] hover:bg-[var(--ink)] hover:text-[var(--ink-inverse)]"
                    style={{ borderRight: '1px solid var(--rule)', color: 'var(--ink)' }}
                  >
                    <span>Mở công cụ</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onJumpToPrompts({ toolId: tool.id })}
                    className="flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 px-3 mono text-[10.5px] font-semibold uppercase tracking-[0.05em] cursor-pointer hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                    style={{ color: 'var(--ink)' }}
                  >
                    <span>{String(promptCount).padStart(2, '0')} Prompt</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 02: Quick Resume Split Grid */}
      <section className="space-y-4">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          <span>02 / TRUY CẬP NHANH &amp; BỘ ÔN TẬP ĐANG LƯU</span>
        </div>

        <div className="swiss-grid grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Featured or Pinned Prompts */}
          <div className="swiss-cell lg:col-span-7 flex flex-col">
            <div
              className="flex items-center justify-between gap-2 px-5 py-3"
              style={{ borderBottom: '1px solid var(--rule)', background: 'var(--surface-alt)' }}
            >
              <span className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
                {pinnedPrompts.length > 0
                  ? `PROMPT ĐÃ GHIM (${String(pinnedPrompts.length).padStart(2, '0')})`
                  : 'PROMPT NỔI BẬT NÊN THỬ NGAY'}
              </span>
              <button
                type="button"
                onClick={() => onSelectTab('prompts')}
                className="inline-flex items-center gap-1 mono text-[10.5px] font-semibold uppercase cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                <span>Tất cả</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 flex-1">
              {(pinnedPrompts.length > 0 ? pinnedPrompts : featuredPrompts).slice(0, 4).map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenPrompt(p)}
                  className={`p-4 text-left flex flex-col justify-between gap-3 cursor-pointer hover:bg-[var(--surface-alt)] min-w-0 border-b ${
                    idx % 2 === 0 ? 'sm:border-r' : ''
                  } ${idx >= 2 ? 'sm:border-b-0' : ''}`}
                  style={{ borderColor: 'var(--rule)' }}
                >
                  <div className="space-y-1.5">
                    <span className="mono text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
                      {formatIndex(idx)} / {p.subjects.join(', ')}
                    </span>
                    <div className="font-display font-semibold text-[14px] leading-snug" style={{ color: 'var(--ink)' }}>
                      {p.title}
                    </div>
                  </div>
                  <div className="mono text-[10.5px] uppercase flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                    <span>Điền biến &amp; copy</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Saved Study Decks */}
          <div className="swiss-cell lg:col-span-5 flex flex-col">
            <div
              className="flex items-center justify-between gap-2 px-5 py-3"
              style={{ borderBottom: '1px solid var(--rule)', background: 'var(--surface-alt)' }}
            >
              <span className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
                BỘ ÔN TẬP ({String(decks.length).padStart(2, '0')})
              </span>
              <button
                type="button"
                onClick={() => onSelectTab('practice')}
                className="inline-flex items-center gap-1 mono text-[10.5px] font-semibold uppercase cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                <span>Mở Luyện tập</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="flex-1">
              {decks.slice(0, 4).map((deck, idx) => {
                const count =
                  deck.mode === 'quiz' ? deck.questions?.length ?? 0 : deck.flashcards?.length ?? 0;
                return (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => onOpenDeck(deck.id)}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors hover:bg-[var(--surface-alt)]"
                    style={{
                      borderBottom: idx < Math.min(decks.length, 4) - 1 ? '1px solid var(--rule)' : undefined,
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-[13.5px] truncate" style={{ color: 'var(--ink)' }}>
                        {deck.title}
                      </div>
                      <div className="mono text-[10.5px] uppercase mt-1" style={{ color: 'var(--ink-muted)' }}>
                        {deck.mode === 'quiz' ? 'QUIZ' : 'CARD'} · {String(count).padStart(2, '0')} MỤC · {deck.subject}
                      </div>
                    </div>
                    <span
                      className="px-2.5 py-1 mono text-[10px] font-semibold uppercase shrink-0"
                      style={{ border: '1px solid var(--ink)', color: 'var(--ink)' }}
                    >
                      LUYỆN →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
