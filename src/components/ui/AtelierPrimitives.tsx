import React, { useEffect, useRef, useState } from "react";
import { ATELIER_SURFACES, useTheme } from "../../contexts/ThemeContext";
import { useLanguage } from "../../contexts/LanguageContext";

/**
 * 4-Square Atelier Swiss Brand Glyph (#141413 / #FAF9F5 / #E5411A / #0038FF)
 */
export const AtelierBrandGlyph: React.FC<{ size?: "sm" | "md" }> = ({
  size = "md",
}) => {
  const dim = size === "sm" ? "w-6 h-6" : "w-7 h-7";
  return (
    <span
      className={`${dim} grid grid-cols-2 grid-rows-2 border border-grid-strong shrink-0 bg-surface`}
      aria-hidden="true"
    >
      <span style={{ backgroundColor: "#141413" }} />
      <span style={{ backgroundColor: "#FAF9F5" }} />
      <span style={{ backgroundColor: "#E5411A" }} />
      <span style={{ backgroundColor: "#0038FF" }} />
    </span>
  );
};

/**
 * 3-Surface Switcher: Warm Cream | Klein Chalk | Dark Matte
 */
export const SurfaceSwitcher: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const { surface, setSurface } = useTheme();
  const { t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("Chọn bề mặt giao diện", "Select archival surface")}
      className="inline-flex items-center border border-grid-strong bg-subtle shrink-0"
    >
      {ATELIER_SURFACES.map((item, idx) => {
        const active = surface === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setSurface(item.id)}
            aria-pressed={active}
            title={item.labelEn}
            className={`h-8 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider uppercase transition-colors ${
              idx > 0 ? "border-l border-grid" : ""
            } ${compact ? "px-2" : "px-2 sm:px-2.5"} ${
              active
                ? "bg-primary text-ink-inverse"
                : "bg-transparent text-secondary hover:text-primary hover:bg-surface"
            }`}
          >
            <span
              className="w-2.5 h-2.5 border border-grid-strong shrink-0 relative"
              style={{ backgroundColor: item.swatchBg }}
              aria-hidden="true"
            >
              <span
                className="absolute bottom-0 right-0 w-1 h-1"
                style={{ backgroundColor: item.swatchAccent }}
              />
            </span>
            {!compact && <span className="hidden lg:inline">{item.code}</span>}
          </button>
        );
      })}
    </div>
  );
};

/**
 * Corner Registration Crosshairs (+) — top-left uses --accent
 */
export const CornerCrosshairs: React.FC = () => (
  <>
    <span className="crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
    <span className="crosshair crosshair--tr" aria-hidden="true" />
    <span className="crosshair crosshair--bl" aria-hidden="true" />
    <span className="crosshair crosshair--br" aria-hidden="true" />
  </>
);

interface CuttingMatFrameProps {
  children: React.ReactNode;
  stamp?: string;
  telemetryLabel?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Calibrated 12×7 Cutting Mat Hero Frame
 * - Desktop (> 760px): 12×7 major SVG grid + 4×4 quarter subdivisions + 45° protractor rays
 * - Mobile (<= 760px): True 1:1 square CSS grid (28px × 28px), hides SVG & XY coords
 */
export const CuttingMatFrame: React.FC<CuttingMatFrameProps> = ({
  children,
  stamp = "ATELIER · COCOCODE · PY10 · 12×7",
  telemetryLabel = "CPYTHON 3.12 · WASM",
  compact = false,
  className = "",
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [pointer, setPointer] = useState<{
    x: number;
    y: number;
    pctX: number;
    pctY: number;
    yaw: number;
    active: boolean;
  }>({
    x: 6.0,
    y: 3.5,
    pctX: 50,
    pctY: 50,
    yaw: 180,
    active: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const matX = relX * 12;
    const matY = (1 - relY) * 7;
    const yaw = Math.round(relX * 360);
    setPointer({
      x: matX,
      y: matY,
      pctX: relX * 100,
      pctY: relY * 100,
      yaw,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setPointer((prev) => ({ ...prev, active: false }));
  };

  const majorCols = Array.from({ length: 13 }, (_, i) => i);
  const majorRows = Array.from({ length: 8 }, (_, i) => i);
  const subCols = Array.from({ length: 49 }, (_, i) => i);
  const subRows = Array.from({ length: 29 }, (_, i) => i);

  return (
    <div
      ref={frameRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative border border-grid-strong bg-surface overflow-hidden swiss-square-grid-bg md:bg-none ${className}`}
    >
      {/* Desktop 12×7 Calibrated Vector Grid (hidden on mobile <= 760px) */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="hidden md:block absolute inset-0 w-full h-full pointer-events-none select-none"
      >
        {/* 4×4 Fine Quarter Subdivisions */}
        {subCols.map((c) => (
          <line
            key={`sc-${c}`}
            x1={c * 25}
            y1={0}
            x2={c * 25}
            y2={700}
            stroke="var(--rule-grid)"
            strokeWidth="1"
            opacity={c % 4 === 0 ? 0 : 0.65}
          />
        ))}
        {subRows.map((r) => (
          <line
            key={`sr-${r}`}
            x1={0}
            y1={r * 25}
            x2={1200}
            y2={r * 25}
            stroke="var(--rule-grid)"
            strokeWidth="1"
            opacity={r % 4 === 0 ? 0 : 0.65}
          />
        ))}

        {/* Major 12×7 Cutting Mat Lines */}
        {majorCols.map((c) => (
          <line
            key={`mc-${c}`}
            x1={c * 100}
            y1={0}
            x2={c * 100}
            y2={700}
            stroke="var(--rule)"
            strokeWidth="1"
          />
        ))}
        {majorRows.map((r) => (
          <line
            key={`mr-${r}`}
            x1={0}
            y1={r * 100}
            x2={1200}
            y2={r * 100}
            stroke="var(--rule)"
            strokeWidth="1"
          />
        ))}

        {/* Dashed 45° & 30° Protractor Rays from Bottom-Left Origin */}
        <line
          x1={0}
          y1={700}
          x2={700}
          y2={0}
          stroke="var(--rule-strong)"
          strokeWidth="1"
          strokeDasharray="4 6"
          opacity="0.45"
        />
        <line
          x1={0}
          y1={700}
          x2={1200}
          y2={7}
          stroke="var(--rule)"
          strokeWidth="1"
          strokeDasharray="3 8"
          opacity="0.4"
        />

        {/* Top & Bottom Ruler Sub-Ticks */}
        {subCols.map((c) => (
          <g key={`rt-${c}`}>
            <line
              x1={c * 25}
              y1={0}
              x2={c * 25}
              y2={c % 4 === 0 ? 10 : 5}
              stroke="var(--rule-strong)"
              strokeWidth="1"
              opacity={c % 4 === 0 ? 0.65 : 0.35}
            />
            <line
              x1={c * 25}
              y1={700}
              x2={c * 25}
              y2={c % 4 === 0 ? 690 : 695}
              stroke="var(--rule-strong)"
              strokeWidth="1"
              opacity={c % 4 === 0 ? 0.65 : 0.35}
            />
          </g>
        ))}
      </svg>

      {/* Live Pointer Drafting Reticle (Desktop hover) */}
      {pointer.active && (
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 pointer-events-none z-[2]"
        >
          <div
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${pointer.pctX}%`,
              backgroundColor: "var(--accent)",
              opacity: 0.38,
            }}
          />
          <div
            className="absolute left-0 right-0 h-px"
            style={{
              top: `${pointer.pctY}%`,
              backgroundColor: "var(--accent)",
              opacity: 0.38,
            }}
          />
          <div
            className="absolute w-[9px] h-[9px] border"
            style={{
              left: `calc(${pointer.pctX}% - 4.5px)`,
              top: `calc(${pointer.pctY}% - 4.5px)`,
              borderColor: "var(--accent)",
              opacity: 0.72,
            }}
          />
        </div>
      )}

      {/* Corner Registration Crosshairs (+) */}
      <CornerCrosshairs />

      {/* Vertical Studio Stamp (hidden <= 1024px) */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute left-2 top-14 font-mono text-[8px] uppercase tracking-[0.16em] text-muted opacity-55 select-none pointer-events-none z-[3]"
        style={{ writingMode: "vertical-rl" }}
      >
        {stamp}
      </div>

      {/* Main Content Stage */}
      <div
        className={`relative z-[4] min-w-0 ${
          compact ? "px-4 py-4 sm:px-6 sm:py-5 lg:pl-9" : "px-5 py-6 sm:px-8 sm:py-8 lg:pl-10"
        }`}
      >
        {children}
      </div>

      {/* Bottom Calibrated Telemetry Strip */}
      <div className="relative z-[4] border-t border-grid bg-subtle/85 px-4 sm:px-6 py-1.5 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.08em] uppercase text-muted select-none">
        <span className="truncate">{telemetryLabel}</span>
        <span className="tabular-nums shrink-0 flex items-center gap-2">
          <span className="hidden md:inline">
            X: {pointer.x.toFixed(2).padStart(5, "0")} · Y:{" "}
            {pointer.y.toFixed(2).padStart(5, "0")} ·
          </span>
          <span>YAW: {String(pointer.yaw).padStart(3, "0")}°</span>
        </span>
      </div>
    </div>
  );
};

interface CuttingMatBackdropProps {
  stamp?: string;
}

/**
 * Full-Viewport Cutting Mat Background Layer (z-0, bottom-most layer)
 * Matches atelier-portfolio calibrated 12×7 drafting mat:
 * - Desktop (>= md): 12×7 major grid + 4×4 quarter subdivisions + 45°/30° protractor rays & origin arc + 48×28 outer ruler ticks + top/bottom/left/right ruler labels + corner crosshairs + vertical stamp + live subtle drafting reticle & bottom-right telemetry readout.
 * - Mobile (< md): true 1:1 square CSS grid (.swiss-square-grid-bg).
 */
export const CuttingMatBackdrop: React.FC<CuttingMatBackdropProps> = ({
  stamp = "ATELIER · COCOCODE · PY10 · 12×7",
}) => {
  const [pointer, setPointer] = useState<{
    pctX: number;
    pctY: number;
    active: boolean;
  }>({
    pctX: 50,
    pctY: 50,
    active: false,
  });

  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth < 768) return;
    let rafId = 0;

    const handleMove = (e: MouseEvent) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        const relX = Math.max(0, Math.min(1, e.clientX / w));
        const relY = Math.max(0, Math.min(1, e.clientY / h));
        setPointer({
          pctX: relX * 100,
          pctY: relY * 100,
          active: true,
        });
      });
    };

    const handleLeave = () => {
      setPointer((prev) => ({ ...prev, active: false }));
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  const majorCols = Array.from({ length: 13 }, (_, i) => i);
  const majorRows = Array.from({ length: 8 }, (_, i) => i);
  const subCols = Array.from({ length: 49 }, (_, i) => i);
  const subRows = Array.from({ length: 29 }, (_, i) => i);
  const colLabels = Array.from({ length: 13 }, (_, i) =>
    String(i).padStart(2, "0")
  );
  const rowLabels = [7, 6, 5, 4, 3, 2, 1].map((n) => String(n).padStart(2, "0"));

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-canvas swiss-square-grid-bg md:bg-none"
    >
      {/* Desktop 12×7 Calibrated Vector Cutting Mat (hidden on mobile < md) */}
      <div className="hidden md:block absolute inset-0 w-full h-full">
        {/* Subtle inset drafting perimeter frame */}
        <div
          className="absolute inset-1.5 border"
          style={{ borderColor: "var(--rule-strong)", opacity: 0.7 }}
        />

        <svg
          viewBox="0 0 1200 700"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          {/* 4×4 Fine Quarter Subdivisions */}
          {subCols.map((c) => (
            <line
              key={`bm-sc-${c}`}
              x1={c * 25}
              y1={0}
              x2={c * 25}
              y2={700}
              stroke="var(--rule-grid)"
              strokeWidth="1"
              opacity={c % 4 === 0 ? 0 : 0.95}
            />
          ))}
          {subRows.map((r) => (
            <line
              key={`bm-sr-${r}`}
              x1={0}
              y1={r * 25}
              x2={1200}
              y2={r * 25}
              stroke="var(--rule-grid)"
              strokeWidth="1"
              opacity={r % 4 === 0 ? 0 : 0.95}
            />
          ))}

          {/* Major 12×7 Cutting Mat Lines */}
          {majorCols.map((c) => (
            <line
              key={`bm-mc-${c}`}
              x1={c * 100}
              y1={0}
              x2={c * 100}
              y2={700}
              stroke="var(--rule)"
              strokeWidth="1"
              opacity="1"
            />
          ))}
          {majorRows.map((r) => (
            <line
              key={`bm-mr-${r}`}
              x1={0}
              y1={r * 100}
              x2={1200}
              y2={r * 100}
              stroke="var(--rule)"
              strokeWidth="1"
              opacity="1"
            />
          ))}

          {/* Dashed 45° & 30° Protractor Rays + Origin Arc from Bottom-Left (0, 700) */}
          <line
            x1={0}
            y1={700}
            x2={700}
            y2={0}
            stroke="var(--rule-strong)"
            strokeWidth="1"
            strokeDasharray="4 6"
            opacity="0.45"
          />
          <line
            x1={0}
            y1={700}
            x2={1200}
            y2={7}
            stroke="var(--rule-strong)"
            strokeWidth="1"
            strokeDasharray="3 8"
            opacity="0.4"
          />
          <path
            d="M 140 700 A 140 140 0 0 0 99 601"
            fill="none"
            stroke="var(--rule-strong)"
            strokeWidth="1"
            strokeDasharray="3 5"
            opacity="0.45"
          />

          {/* Top & Bottom Ruler Sub-Ticks */}
          {subCols.map((c) => (
            <g key={`bm-tx-${c}`}>
              <line
                x1={c * 25}
                y1={0}
                x2={c * 25}
                y2={c % 4 === 0 ? 11 : 5}
                stroke="var(--rule-strong)"
                strokeWidth="1"
                opacity={c % 4 === 0 ? 0.8 : 0.45}
              />
              <line
                x1={c * 25}
                y1={700}
                x2={c * 25}
                y2={c % 4 === 0 ? 689 : 695}
                stroke="var(--rule-strong)"
                strokeWidth="1"
                opacity={c % 4 === 0 ? 0.8 : 0.45}
              />
            </g>
          ))}

          {/* Left & Right Ruler Sub-Ticks */}
          {subRows.map((r) => (
            <g key={`bm-ty-${r}`}>
              <line
                x1={0}
                y1={r * 25}
                x2={r % 4 === 0 ? 11 : 5}
                y2={r * 25}
                stroke="var(--rule-strong)"
                strokeWidth="1"
                opacity={r % 4 === 0 ? 0.8 : 0.45}
              />
              <line
                x1={1200}
                y1={r * 25}
                x2={r % 4 === 0 ? 1189 : 1195}
                y2={r * 25}
                stroke="var(--rule-strong)"
                strokeWidth="1"
                opacity={r % 4 === 0 ? 0.8 : 0.45}
              />
            </g>
          ))}
        </svg>

        {/* Live Subtle Drafting Reticle (Desktop) */}
        {pointer.active && (
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute top-0 bottom-0 w-px"
              style={{
                left: `${pointer.pctX}%`,
                backgroundColor: "var(--accent)",
                opacity: 0.24,
              }}
            />
            <div
              className="absolute left-0 right-0 h-px"
              style={{
                top: `${pointer.pctY}%`,
                backgroundColor: "var(--accent)",
                opacity: 0.24,
              }}
            />
            <div
              className="absolute w-[9px] h-[9px] border"
              style={{
                left: `calc(${pointer.pctX}% - 4.5px)`,
                top: `calc(${pointer.pctY}% - 4.5px)`,
                borderColor: "var(--accent)",
                opacity: 0.45,
              }}
            />
          </div>
        )}

        {/* Top Ruler Index Labels (below TopNavigationBar) */}
        <div
          className="absolute inset-x-0 top-14 px-3.5 flex items-center justify-between font-mono text-[9.5px] text-muted tabular-nums"
          style={{ opacity: 0.85 }}
        >
          {colLabels.map((lbl) => (
            <span key={`tl-${lbl}`}>{lbl}</span>
          ))}
        </div>

        {/* Bottom Ruler Index Labels (00..12) */}
        <div
          className="absolute inset-x-0 bottom-10 px-3.5 flex items-center justify-between font-mono text-[9.5px] text-muted tabular-nums"
          style={{ opacity: 0.85 }}
        >
          {colLabels.map((lbl) => (
            <span key={`bl-${lbl}`}>{lbl}</span>
          ))}
        </div>

        {/* Left Ruler Index Labels (07..01) */}
        <div
          className="absolute top-20 bottom-16 left-2.5 flex flex-col justify-between font-mono text-[9.5px] text-muted tabular-nums"
          style={{ opacity: 0.85 }}
        >
          {rowLabels.map((lbl) => (
            <span key={`ll-${lbl}`}>{lbl}</span>
          ))}
        </div>

        {/* Right Ruler Index Labels (07..01) */}
        <div
          className="absolute top-20 bottom-16 right-2.5 flex flex-col justify-between font-mono text-[9.5px] text-muted tabular-nums"
          style={{ opacity: 0.85 }}
        >
          {rowLabels.map((lbl) => (
            <span key={`rl-${lbl}`}>{lbl}</span>
          ))}
        </div>

        {/* Corner Registration Crosshairs */}
        <div className="absolute inset-2">
          <CornerCrosshairs />
        </div>

        {/* Vertical Studio Stamp on Left Margin */}
        <div
          className="hidden lg:block absolute left-2.5 top-20 font-mono text-[8px] uppercase tracking-[0.18em] text-muted opacity-55"
          style={{ writingMode: "vertical-rl" }}
        >
          {stamp}
        </div>
      </div>
    </div>
  );
};
