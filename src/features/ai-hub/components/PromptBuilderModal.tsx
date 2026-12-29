import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  CopyPlus,
  ExternalLink,
  RotateCcw,
  X,
} from 'lucide-react';
import type { PromptItem, ToolItem } from '../types';
import {
  buildPromptSegments,
  COMMON_VAR_META,
  extractVariables,
  formatVarLabel,
  parseVarHints,
  renderPrompt,
} from '../utils/promptVars';
import { copyToClipboard } from '../utils/clipboard';
import { PROMPT_CATEGORY_META } from '../utils/uiMeta';

interface PromptBuilderModalProps {
  prompt: PromptItem | null;
  tool?: ToolItem;
  isPinned: boolean;
  onClose: () => void;
  onTogglePin: (promptId: string) => void;
  onDuplicateToPersonal: (prompt: PromptItem, filledTemplate: string) => void;
}

export const PromptBuilderModal: React.FC<PromptBuilderModalProps> = ({
  prompt,
  tool,
  isPinned,
  onClose,
  onTogglePin,
  onDuplicateToPersonal,
}) => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copiedState, setCopiedState] = useState<'none' | 'copied' | 'opened'>('none');
  const [duplicated, setDuplicated] = useState(false);
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');

  const variables = useMemo(() => (prompt ? extractVariables(prompt.template) : []), [prompt]);
  const hints = useMemo(() => (prompt ? parseVarHints(prompt.var_hints) : {}), [prompt]);

  useEffect(() => {
    setValues({});
    setCopiedState('none');
    setDuplicated(false);
    setMobilePane('form');
  }, [prompt?.id]);

  useEffect(() => {
    if (!prompt) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prompt, onClose]);

  if (!prompt) return null;

  const segments = buildPromptSegments(prompt.template, values);
  const finalPrompt = renderPrompt(prompt.template, values);
  const filledCount = variables.filter((v) => (values[v] ?? '').trim() !== '').length;
  const catMeta = PROMPT_CATEGORY_META[prompt.category];

  const handleCopy = async (openTool: boolean) => {
    await copyToClipboard(finalPrompt);
    setCopiedState(openTool ? 'opened' : 'copied');
    if (openTool && tool?.url) {
      window.open(tool.url, '_blank', 'noopener,noreferrer');
    }
    window.setTimeout(() => setCopiedState('none'), 2400);
  };

  const handleDuplicate = () => {
    onDuplicateToPersonal(prompt, prompt.template);
    setDuplicated(true);
    window.setTimeout(() => setDuplicated(false), 2000);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5"
      style={{ background: 'rgba(18, 18, 16, 0.62)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={prompt.title}
        className="swiss-frame--ink w-full h-[100dvh] sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden"
        style={{ maxWidth: 'min(980px, 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="hidden sm:block crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
        <span className="hidden sm:block crosshair crosshair--tr" aria-hidden="true" />
        <span className="hidden sm:block crosshair crosshair--bl" aria-hidden="true" />
        <span className="hidden sm:block crosshair crosshair--br" aria-hidden="true" />

        {/* Header */}
        <div
          className="px-4 sm:px-5 py-3 sm:py-4 flex items-start justify-between gap-2.5 shrink-0"
          style={{ borderBottom: '1px solid var(--ink)', background: 'var(--surface-base)' }}
        >
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 mono text-[10px] sm:text-[10.5px] uppercase">
              <span
                className="inline-flex items-center gap-1.5 px-1.5 py-0.5 font-semibold"
                style={{ border: '1px solid var(--rule-strong)', color: 'var(--ink)' }}
              >
                <span className="w-2 h-2" style={{ background: catMeta.pigment }} />
                {catMeta.code}
              </span>
              {tool && (
                <span
                  className="px-1.5 py-0.5 truncate max-w-[160px] sm:max-w-none"
                  style={{ border: '1px solid var(--rule)', color: 'var(--ink-soft)' }}
                >
                  {tool.name.replace('Google ', '')}
                </span>
              )}
              {prompt.isCustom && (
                <span
                  className="px-1.5 py-0.5 font-semibold"
                  style={{ border: '1px solid var(--accent)', color: 'var(--accent)' }}
                >
                  CÁ NHÂN
                </span>
              )}
            </div>
            <h2
              className="font-display text-[15.5px] sm:text-xl font-bold leading-snug line-clamp-2"
              style={{ color: 'var(--ink)' }}
            >
              {prompt.title}
            </h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleDuplicate}
              title="Lưu bản sao vào kho cá nhân"
              className="sm:hidden btn btn--outline !min-h-[40px] !p-2"
            >
              {duplicated ? <Check className="w-4 h-4" style={{ color: '#137A58' }} /> : <CopyPlus className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onTogglePin(prompt.id)}
              title={isPinned ? 'Bỏ ghim prompt' : 'Ghim prompt yêu thích'}
              className="btn !min-h-[40px] !p-2"
              style={{
                border: `1px solid ${isPinned ? 'var(--accent)' : 'var(--rule-strong)'}`,
                background: isPinned ? 'var(--accent-soft)' : 'transparent',
                color: isPinned ? 'var(--accent)' : 'var(--ink)',
              }}
            >
              {isPinned ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn btn--outline !min-h-[40px] !p-2"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile 2-Pane Switcher (hidden on lg+) */}
        <div
          className="lg:hidden grid grid-cols-2 shrink-0"
          style={{ borderBottom: '1px solid var(--ink)', background: 'var(--surface-alt)' }}
        >
          <button
            type="button"
            onClick={() => setMobilePane('form')}
            className="py-2.5 mono text-[11px] font-bold uppercase tracking-[0.06em] cursor-pointer"
            style={{
              background: mobilePane === 'form' ? 'var(--ink)' : 'transparent',
              color: mobilePane === 'form' ? 'var(--ink-inverse)' : 'var(--ink-soft)',
            }}
          >
            01 ĐIỀN BIẾN ({filledCount}/{variables.length})
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className="py-2.5 mono text-[11px] font-bold uppercase tracking-[0.06em] cursor-pointer"
            style={{
              borderLeft: '1px solid var(--rule-strong)',
              background: mobilePane === 'preview' ? 'var(--ink)' : 'transparent',
              color: mobilePane === 'preview' ? 'var(--ink-inverse)' : 'var(--ink-soft)',
            }}
          >
            02 XEM TRƯỚC
          </button>
        </div>

        {/* 2-Column Split Drafting Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 min-h-0">
          {/* Left Inspector: Variable Form */}
          <div
            className={`lg:col-span-5 p-4 sm:p-5 space-y-4 min-w-0 lg:border-r ${
              mobilePane === 'form' ? 'block' : 'hidden lg:block'
            }`}
            style={{
              background: 'var(--surface-base)',
              borderColor: 'var(--rule)',
            }}
          >
            <div className="hidden lg:flex items-center justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--rule)' }}>
              <span className="mono text-[10.5px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
                01 / ĐIỀN THÔNG TIN ({filledCount}/{variables.length})
              </span>
              {filledCount > 0 && (
                <button
                  type="button"
                  onClick={() => setValues({})}
                  className="inline-flex items-center gap-1 mono text-[10px] uppercase cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Xóa</span>
                </button>
              )}
            </div>

            {filledCount > 0 && (
              <div className="flex justify-end lg:hidden">
                <button
                  type="button"
                  onClick={() => setValues({})}
                  className="inline-flex items-center gap-1 mono text-[10.5px] font-semibold uppercase cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Xóa tất cả biến</span>
                </button>
              </div>
            )}

            {variables.length === 0 ? (
              <div
                className="p-4 text-[13px] leading-relaxed"
                style={{ border: '1px dashed var(--rule-strong)', color: 'var(--ink-soft)' }}
              >
                Prompt này không có biến trống — có thể copy và dùng ngay.
              </div>
            ) : (
              <div className="space-y-4">
                {variables.map((varKey) => {
                  const meta = COMMON_VAR_META[varKey];
                  const hint = hints[varKey] || meta?.placeholder || `Nhập ${formatVarLabel(varKey).toLowerCase()}...`;
                  const val = values[varKey] ?? '';

                  return (
                    <div key={varKey} className="space-y-1.5">
                      <label className="flex items-center justify-between gap-2 mono text-[10.5px] uppercase">
                        <span className="font-bold" style={{ color: 'var(--ink)' }}>
                          {formatVarLabel(varKey)}
                        </span>
                        <code style={{ color: 'var(--accent)' }}>{`{{${varKey}}}`}</code>
                      </label>

                      {meta?.multiline ? (
                        <textarea
                          rows={3}
                          value={val}
                          onChange={(e) => setValues((prev) => ({ ...prev, [varKey]: e.target.value }))}
                          placeholder={hint}
                          className="swiss-input resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => setValues((prev) => ({ ...prev, [varKey]: e.target.value }))}
                          placeholder={hint}
                          className="swiss-input"
                        />
                      )}

                      {meta?.chips && (
                        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-0.5 -mx-1 px-1">
                          {meta.chips.map((chip) => {
                            const active = val === chip;
                            return (
                              <button
                                key={chip}
                                type="button"
                                onClick={() => setValues((prev) => ({ ...prev, [varKey]: chip }))}
                                className="px-3 sm:px-2 py-1.5 sm:py-0.5 min-h-[34px] sm:min-h-0 shrink-0 mono text-[10.5px] sm:text-[10px] font-medium cursor-pointer"
                                style={{
                                  border: `1px solid ${active ? 'var(--ink)' : 'var(--rule-strong)'}`,
                                  background: active ? 'var(--ink)' : 'var(--surface-elevated)',
                                  color: active ? 'var(--ink-inverse)' : 'var(--ink-soft)',
                                }}
                              >
                                {chip}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {prompt.tips && (
              <div
                className="p-3 text-[12px] leading-relaxed"
                style={{
                  borderLeft: '2px solid var(--accent)',
                  background: 'var(--surface-alt)',
                  color: 'var(--ink-soft)',
                }}
              >
                <span className="mono text-[10px] font-bold uppercase block mb-1" style={{ color: 'var(--accent)' }}>
                  Ghi chú kỹ thuật
                </span>
                {prompt.tips}
              </div>
            )}
          </div>

          {/* Right Stage: Live Highlighted Preview */}
          <div
            className={`lg:col-span-7 p-4 sm:p-5 flex-col gap-3 min-w-0 ${
              mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
            }`}
            style={{ background: 'var(--surface-alt)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--rule)' }}>
              <span className="mono text-[10.5px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
                02 / XEM TRƯỚC PROMPT
              </span>
              <div className="flex items-center gap-3 mono text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2" style={{ background: 'var(--accent)' }} />
                  Đã điền
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2" style={{ border: '1px dashed var(--ink-muted)' }} />
                  Chưa điền
                </span>
              </div>
            </div>

            <div
              className="flex-1 min-h-[240px] p-4 mono text-[13px] sm:text-[12.5px] leading-[1.7] whitespace-pre-wrap overflow-y-auto"
              style={{
                border: '1px solid var(--rule-strong)',
                background: 'var(--surface-elevated)',
                color: 'var(--ink)',
              }}
            >
              {segments.map((seg, i) => {
                if (seg.type === 'filled') {
                  return (
                    <span
                      key={i}
                      className="px-1 font-semibold"
                      style={{
                        background: 'var(--accent-soft)',
                        borderBottom: '1.5px solid var(--accent)',
                        color: 'var(--ink)',
                      }}
                    >
                      {seg.content}
                    </span>
                  );
                }
                if (seg.type === 'placeholder') {
                  return (
                    <span
                      key={i}
                      className="px-1"
                      style={{
                        border: '1px dashed var(--rule-strong)',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {seg.content}
                    </span>
                  );
                }
                return <React.Fragment key={i}>{seg.content}</React.Fragment>;
              })}
            </div>

            <div className="mono text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
              {finalPrompt.length} KÝ TỰ · LỚP {prompt.grades.join('/')} · MÔN {prompt.subjects.join(', ')}
            </div>
          </div>
        </div>

        {/* Sticky Thumb Footer */}
        <div
          className="px-3 sm:px-5 py-2.5 sm:py-3 shrink-0 pb-safe"
          style={{ borderTop: '1px solid var(--ink)', background: 'var(--surface-base)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={handleDuplicate} className="hidden sm:inline-flex btn btn--outline">
              {duplicated ? <Check className="w-3.5 h-3.5" style={{ color: '#137A58' }} /> : <CopyPlus className="w-3.5 h-3.5" />}
              <span>{duplicated ? 'Đã lưu bản sao' : 'Lưu vào kho cá nhân'}</span>
            </button>

            <div className="grid grid-cols-2 sm:flex w-full sm:w-auto gap-2">
              <button type="button" onClick={() => handleCopy(false)} className="btn btn--outline !min-h-[46px] sm:!min-h-0">
                {copiedState === 'copied' ? <Check className="w-3.5 h-3.5" style={{ color: '#137A58' }} /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedState === 'copied' ? 'Đã copy' : 'Copy'}</span>
              </button>

              {tool && (
                <button type="button" onClick={() => handleCopy(true)} className="btn btn--primary !min-h-[46px] sm:!min-h-0">
                  {copiedState === 'opened' ? <Check className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                  <span className="sm:hidden">
                    {copiedState === 'opened' ? 'Đã mở' : 'Copy & Mở AI'}
                  </span>
                  <span className="hidden sm:inline truncate">
                    {copiedState === 'opened' ? 'Đã mở' : `Copy & ${tool.name.replace('Google ', '').replace(' (Magic Media)', '')}`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
