import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { PlaybookItem, PromptItem, ToolItem } from '../types';
import { formatIndex, PROMPT_CATEGORY_META, TOOL_CATEGORY_META } from '../utils/uiMeta';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  tools: ToolItem[];
  prompts: PromptItem[];
  playbooks: PlaybookItem[];
  onSelectTool: (tool: ToolItem) => void;
  onSelectPrompt: (prompt: PromptItem) => void;
  onSelectPlaybook: (playbook: PlaybookItem) => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  open,
  onClose,
  tools,
  prompts,
  playbooks,
  onSelectTool,
  onSelectPrompt,
  onSelectPlaybook,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const matchedTools = useMemo(() => {
    if (!q) return tools.slice(0, 4);
    return tools
      .filter((t) =>
        `${t.name} ${t.tagline} ${t.description} ${t.best_for.join(' ')} ${t.category}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [tools, q]);

  const matchedPrompts = useMemo(() => {
    if (!q) return prompts.filter((p) => p.featured).slice(0, 5);
    return prompts
      .filter((p) =>
        `${p.title} ${p.template} ${p.subjects.join(' ')} ${p.category} ${p.tool_id}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 8);
  }, [prompts, q]);

  const matchedPlaybooks = useMemo(() => {
    if (!q) return playbooks.slice(0, 2);
    return playbooks
      .filter((pb) => `${pb.title} ${pb.goal} ${pb.subjects.join(' ')}`.toLowerCase().includes(q))
      .slice(0, 4);
  }, [playbooks, q]);

  if (!open) return null;

  const hasAny = matchedTools.length > 0 || matchedPrompts.length > 0 || matchedPlaybooks.length > 0;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center pt-0 sm:pt-[10vh] px-0 sm:px-4"
      style={{ background: 'rgba(18, 18, 16, 0.58)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm nhanh"
        className="swiss-frame--ink w-full h-[100dvh] sm:h-auto flex flex-col overflow-hidden"
        style={{ maxWidth: 'min(720px, 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
        <span className="crosshair crosshair--tr" aria-hidden="true" />

        <div
          className="flex items-center gap-3 px-4 py-3.5"
          style={{ borderBottom: '1px solid var(--ink)', background: 'var(--surface-base)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm công cụ (NotebookLM, Canva...), prompt (đề cương, PDF...) hoặc môn học..."
            className="flex-1 bg-transparent text-[13.5px] mono focus:outline-none min-w-0"
            style={{ color: 'var(--ink)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="btn btn--ghost !p-1"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto">
          {!hasAny && (
            <div className="py-10 text-center mono text-xs uppercase" style={{ color: 'var(--ink-muted)' }}>
              KHÔNG TÌM THẤY KẾT QUẢ CHO “{query}”
            </div>
          )}

          {matchedPrompts.length > 0 && (
            <div>
              <div
                className="px-4 py-2 mono text-[10px] font-bold uppercase tracking-[0.1em]"
                style={{
                  background: 'var(--surface-alt)',
                  borderBottom: '1px solid var(--rule)',
                  color: 'var(--ink-muted)',
                }}
              >
                01 / PROMPTS ({String(matchedPrompts.length).padStart(2, '0')})
              </div>
              {matchedPrompts.map((p, idx) => {
                const cat = PROMPT_CATEGORY_META[p.category];
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPrompt(p);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer transition-colors hover:bg-[var(--surface-alt)]"
                    style={{ borderBottom: '1px solid var(--rule)' }}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mono text-[10.5px] shrink-0 pt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {formatIndex(idx)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-semibold text-[13.5px] truncate" style={{ color: 'var(--ink)' }}>
                          {p.title}
                        </div>
                        <div className="flex items-center gap-2 mt-1 mono text-[10.5px]">
                          <span className="inline-flex items-center gap-1" style={{ color: 'var(--ink)' }}>
                            <span className="w-1.5 h-1.5" style={{ background: cat.pigment }} />
                            {cat.code}
                          </span>
                          <span className="truncate" style={{ color: 'var(--ink-muted)' }}>
                            {p.subjects.join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                  </button>
                );
              })}
            </div>
          )}

          {matchedTools.length > 0 && (
            <div>
              <div
                className="px-4 py-2 mono text-[10px] font-bold uppercase tracking-[0.1em]"
                style={{
                  background: 'var(--surface-alt)',
                  borderBottom: '1px solid var(--rule)',
                  color: 'var(--ink-muted)',
                }}
              >
                02 / TOOLS ({String(matchedTools.length).padStart(2, '0')})
              </div>
              {matchedTools.map((t, idx) => {
                const cat = TOOL_CATEGORY_META[t.category];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onSelectTool(t);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer transition-colors hover:bg-[var(--surface-alt)]"
                    style={{ borderBottom: '1px solid var(--rule)' }}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mono text-[10.5px] shrink-0 pt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {formatIndex(idx)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-semibold text-[13.5px]" style={{ color: 'var(--ink)' }}>
                          {t.name}
                        </div>
                        <div className="mono text-[10.5px] truncate mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                          <span className="inline-block w-1.5 h-1.5 mr-1.5" style={{ background: cat.pigment }} />
                          {cat.code} · {t.tagline}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                  </button>
                );
              })}
            </div>
          )}

          {matchedPlaybooks.length > 0 && (
            <div>
              <div
                className="px-4 py-2 mono text-[10px] font-bold uppercase tracking-[0.1em]"
                style={{
                  background: 'var(--surface-alt)',
                  borderBottom: '1px solid var(--rule)',
                  color: 'var(--ink-muted)',
                }}
              >
                03 / PLAYBOOKS ({String(matchedPlaybooks.length).padStart(2, '0')})
              </div>
              {matchedPlaybooks.map((pb, idx) => (
                <button
                  key={pb.id}
                  type="button"
                  onClick={() => {
                    onSelectPlaybook(pb);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer transition-colors hover:bg-[var(--surface-alt)]"
                  style={{ borderBottom: '1px solid var(--rule)' }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mono text-[10.5px] shrink-0 pt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {formatIndex(idx)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-[13.5px] truncate" style={{ color: 'var(--ink)' }}>
                        {pb.title}
                      </div>
                      <div className="mono text-[10.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {pb.duration} · {pb.steps.length} BƯỚC
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          className="px-4 py-2 flex items-center justify-between mono text-[10px] uppercase tracking-[0.06em]"
          style={{ background: 'var(--surface-alt)', color: 'var(--ink-muted)' }}
        >
          <span>GÕ TÊN MÔN: TOÁN · VĂN · PDF · QUIZ</span>
          <span>ESC: ĐÓNG</span>
        </div>
      </div>
    </div>
  );
};
