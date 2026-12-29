import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import type { PromptCategory, TabId } from '../types';
import { PROMPT_CATEGORY_META } from '../utils/uiMeta';

interface CuttingMatHeroProps {
  toolCount: number;
  promptCount: number;
  playbookCount: number;
  skillCounts: Record<PromptCategory, number>;
  onOpenSearch: () => void;
  onSelectTab: (tab: TabId) => void;
  onJumpToCategory: (category: PromptCategory) => void;
}

const CORE_SKILLS: { id: PromptCategory; num: string; title: string; note: string }[] = [
  { id: 'notebooklm', num: '01', title: 'NotebookLM & Nguồn', note: 'Hỏi đáp bám sát PDF/SGK' },
  { id: 'pdf', num: '02', title: 'Phân tích file PDF', note: 'Tóm tắt & kiểm chứng số liệu' },
  { id: 'outline', num: '03', title: 'Soạn đề cương ôn tập', note: 'Checklist & sơ đồ tư duy' },
  { id: 'image', num: '04', title: 'Tạo hình ảnh minh họa', note: 'Prompt vẽ slide không lỗi chữ' },
];

export const CuttingMatHero: React.FC<CuttingMatHeroProps> = ({
  toolCount,
  promptCount,
  playbookCount,
  skillCounts,
  onOpenSearch,
  onSelectTab,
  onJumpToCategory,
}) => {
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: 6,
    y: 3.5,
    active: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setPointer({ x: rx * 12, y: (1 - ry) * 7, active: true });
  };

  const handleMouseLeave = () => {
    setPointer((prev) => ({ ...prev, active: false }));
  };

  const xPct = (pointer.x / 12) * 100;
  const yPct = ((7 - pointer.y) / 7) * 100;
  const xLabel = pointer.x.toFixed(2).padStart(5, '0');
  const yLabel = pointer.y.toFixed(2).padStart(5, '0');

  return (
    <section
      className="cutting-mat-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Corner Calibration Crosshairs */}
      <span className="crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
      <span className="crosshair crosshair--tr" aria-hidden="true" />
      <span className="crosshair crosshair--bl" aria-hidden="true" />
      <span className="crosshair crosshair--br" aria-hidden="true" />

      {/* Vertical Studio Stamp (hidden <= 1024px) */}
      <div className="vertical-stamp" aria-hidden="true">
        AI STUDY HUB · THPT 10–12 · GRID 12×7 · 0 VNĐ
      </div>

      {/* Desktop Calibrated 12x7 Cutting Mat SVG Layer (hidden <= 760px) */}
      <svg
        className="hero-cutting-mat-layer"
        viewBox="0 0 1200 700"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {Array.from({ length: 49 }).map((_, i) => {
          const x = (i / 48) * 1200;
          const isMajor = i % 4 === 0;
          const h = isMajor ? 10 : 5;
          return (
            <g key={`vx-${i}`}>
              <line x1={x} y1={0} x2={x} y2={h} stroke="var(--rule-strong)" strokeWidth={isMajor ? 1 : 0.7} />
              <line x1={x} y1={700 - h} x2={x} y2={700} stroke="var(--rule-strong)" strokeWidth={isMajor ? 1 : 0.7} />
            </g>
          );
        })}
        {Array.from({ length: 29 }).map((_, i) => {
          const y = (i / 28) * 700;
          const isMajor = i % 4 === 0;
          const w = isMajor ? 10 : 5;
          return (
            <g key={`hy-${i}`}>
              <line x1={0} y1={y} x2={w} y2={y} stroke="var(--rule-strong)" strokeWidth={isMajor ? 1 : 0.7} />
              <line x1={1200 - w} y1={y} x2={1200} y2={y} stroke="var(--rule-strong)" strokeWidth={isMajor ? 1 : 0.7} />
            </g>
          );
        })}
        {Array.from({ length: 11 }).map((_, i) => {
          const x = ((i + 1) / 12) * 1200;
          return (
            <line key={`gx-${i}`} x1={x} y1={0} x2={x} y2={700} stroke="var(--rule-grid)" strokeWidth={1} />
          );
        })}
        {Array.from({ length: 6 }).map((_, i) => {
          const y = ((i + 1) / 7) * 700;
          return (
            <line key={`gy-${i}`} x1={0} y1={y} x2={1200} y2={y} stroke="var(--rule-grid)" strokeWidth={1} />
          );
        })}
        <line
          x1={0}
          y1={700}
          x2={700}
          y2={0}
          stroke="var(--rule-grid)"
          strokeWidth={1}
          strokeDasharray="6 6"
        />
        <circle
          cx={1200}
          cy={0}
          r={240}
          fill="none"
          stroke="var(--accent)"
          strokeOpacity={0.14}
          strokeWidth={44}
        />
        <circle
          cx={1200}
          cy={0}
          r={310}
          fill="none"
          stroke="var(--rule)"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
      </svg>

      {/* Live Pointer Drafting Reticle (desktop only) */}
      {pointer.active && (
        <div
          className="hidden md:block pointer-events-none absolute inset-0"
          style={{ zIndex: 2 }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-y-0 w-px"
            style={{ left: `${xPct}%`, background: 'var(--accent)', opacity: 0.24 }}
          />
          <div
            className="absolute inset-x-0 h-px"
            style={{ top: `${yPct}%`, background: 'var(--accent)', opacity: 0.24 }}
          />
          <div
            className="absolute w-[9px] h-[9px] -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${xPct}%`,
              top: `${yPct}%`,
              border: '1px solid var(--accent)',
              opacity: 0.7,
            }}
          />
        </div>
      )}

      {/* Content Layer */}
      <div className="relative z-10 px-4 pt-5 pb-0 sm:px-9 sm:pt-10 lg:pl-14 lg:pr-10">
        {/* Top Ruler Meta Strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-1.5 pb-3.5 sm:pb-5 border-b"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>00 / CỔNG HỌC TẬP AI — THPT</span>
          </div>
          <div
            className="mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.06em]"
            style={{ color: 'var(--ink-muted)' }}
          >
            {String(toolCount).padStart(2, '0')} TOOLS · {String(promptCount).padStart(2, '0')} PROMPTS · {String(playbookCount).padStart(2, '0')} PB
          </div>
        </div>

        {/* Main Hero Editorial Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 py-5 sm:py-9 items-end">
          <div className="lg:col-span-8 space-y-2.5 sm:space-y-4 min-w-0">
            <h1
              className="font-display font-bold tracking-[-0.03em] leading-[1.06]"
              style={{ fontSize: 'clamp(24px, 4.2vw, 48px)', color: 'var(--ink)' }}
            >
              Tổng hợp công cụ, prompt chuẩn &amp; quy trình tự học AI cho học sinh THPT.
            </h1>
            <p className="text-[13px] sm:text-[15px] leading-[1.55] max-w-2xl" style={{ color: 'var(--ink-soft)' }}>
              Không cần đăng nhập. Điền nhanh môn học, lớp và chủ đề để copy prompt chuẩn hoặc dán kết quả AI về tự luyện Flashcard &amp; Trắc nghiệm.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-2 min-w-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 text-left cursor-pointer"
              style={{
                border: '1px solid var(--ink)',
                background: 'var(--surface-base)',
                color: 'var(--ink-muted)',
              }}
            >
              <span className="flex items-center gap-2 text-[11.5px] sm:text-[12px] mono truncate">
                <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--ink)' }} />
                <span className="truncate">TÌM CÔNG CỤ, PROMPT, MÔN…</span>
              </span>
              <span
                className="hidden sm:inline mono text-[10px] px-1.5 py-0.5 shrink-0"
                style={{ border: '1px solid var(--rule-strong)', color: 'var(--ink)' }}
              >
                ⌘K
              </span>
            </button>

            <div className="hero-cta-row flex gap-2">
              <button type="button" onClick={() => onSelectTab('prompts')} className="btn btn--primary flex-1">
                <span>Kho Prompt</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onSelectTab('practice')} className="btn btn--outline flex-1">
                <span>Luyện Quiz</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Core Skills Hairline Index Strip (2x2 mobile clean borders, 4-col desktop) */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 -mx-4 sm:-mx-9 lg:-ml-14 lg:-mr-10"
          style={{ borderTop: '1px solid var(--ink)', background: 'var(--surface-base)' }}
        >
          {CORE_SKILLS.map((skill, idx) => {
            const meta = PROMPT_CATEGORY_META[skill.id];
            const count = skillCounts[skill.id] || 0;
            const borderClasses =
              idx === 0
                ? 'border-r border-b lg:border-b-0'
                : idx === 1
                ? 'border-b lg:border-r lg:border-b-0'
                : idx === 2
                ? 'border-r lg:border-b-0'
                : '';

            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => onJumpToCategory(skill.id)}
                className={`group text-left p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 cursor-pointer min-w-0 hover:bg-[var(--surface-alt)] ${borderClasses}`}
                style={{ borderColor: 'var(--rule)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 mono text-[10px] sm:text-[10.5px] font-semibold tracking-[0.06em]">
                    <span
                      className="w-2 h-2 shrink-0"
                      style={{ background: meta.pigment }}
                      aria-hidden="true"
                    />
                    <span style={{ color: 'var(--ink-muted)' }}>{skill.num}</span>
                    <span style={{ color: 'var(--ink)' }}>{meta.code}</span>
                  </span>
                  <span className="mono text-[10px] sm:text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                    {String(count).padStart(2, '0')}
                  </span>
                </div>

                <div className="min-w-0">
                  <div
                    className="font-display font-semibold text-[13px] sm:text-[14.5px] leading-snug whitespace-normal flex items-start justify-between gap-1"
                    style={{ color: 'var(--ink)' }}
                  >
                    <span>{skill.title}</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-50 group-hover:opacity-100"
                      style={{ color: 'var(--accent)' }}
                    />
                  </div>
                  <div className="text-[11px] sm:text-[11.5px] mt-0.5 leading-snug whitespace-normal" style={{ color: 'var(--ink-muted)' }}>
                    {skill.note}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Drafting Telemetry Strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 py-2 mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.09em] -mx-4 px-4 sm:-mx-9 sm:px-9 lg:-ml-14 lg:-mr-10 lg:pl-14 lg:pr-10"
          style={{
            background: 'var(--surface-alt)',
            borderTop: '1px solid var(--rule)',
            color: 'var(--ink-muted)',
          }}
        >
          <span className="telemetry-xy">
            X: {xLabel} · Y: {yLabel} · UNIT: CM
          </span>
          <span className="flex items-center gap-3">
            <span>SCALE 1:1</span>
            <span>·</span>
            <span>DIN 476 / 12×7 MAT</span>
          </span>
        </div>
      </div>
    </section>
  );
};
