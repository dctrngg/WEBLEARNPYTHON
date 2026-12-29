import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Database,
  Download,
  ExternalLink,
  GraduationCap,
  Layers,
  RefreshCw,
  Search,
  Sparkles,
  Timer,
  Upload,
  X,
} from 'lucide-react';
import type { DataSourceState, SurfaceId, TabId } from '../types';
import { extractSheetIdFromInput } from '../config/sheet';
import { formatRelativeTime, SURFACE_OPTIONS } from '../utils/uiMeta';

interface LayoutProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  surface: SurfaceId;
  onChangeSurface: (surface: SurfaceId) => void;
  onOpenSearch: () => void;
  dataSource: DataSourceState;
  onRefreshData: (sheetId?: string) => Promise<void>;
  onSaveSheetId: (rawInput: string) => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (file: File) => Promise<{ ok: boolean; message: string }>;
  pinnedCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: TabId;
  num: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'tools', num: '01', label: 'Công cụ', shortLabel: 'Công cụ', icon: Sparkles },
  { id: 'prompts', num: '02', label: 'Prompt', shortLabel: 'Prompt', icon: Layers },
  { id: 'playbooks', num: '03', label: 'Quy trình', shortLabel: 'Quy trình', icon: Compass },
  { id: 'practice', num: '04', label: 'Luyện tập', shortLabel: 'Luyện', icon: GraduationCap },
  { id: 'focus', num: '05', label: 'Tập trung', shortLabel: 'Focus', icon: Timer },
  { id: 'guide', num: '06', label: 'Cẩm nang', shortLabel: 'Cẩm nang', icon: BookOpen },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onSelectTab,
  surface,
  onChangeSurface,
  onOpenSearch,
  dataSource,
  onRefreshData,
  onSaveSheetId,
  onExportBackup,
  onImportBackup,
  pinnedCount,
  children,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sheetInput, setSheetInput] = useState(dataSource.sheetId);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [sheetFeedback, setSheetFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openSettings = () => {
    setSheetInput(dataSource.sheetId);
    setImportFeedback(null);
    setSheetFeedback(null);
    setSettingsOpen(true);
  };

  const cycleSurface = () => {
    const idx = SURFACE_OPTIONS.findIndex((o) => o.id === surface);
    const next = SURFACE_OPTIONS[(idx + 1) % SURFACE_OPTIONS.length];
    onChangeSurface(next.id);
  };

  const currentSurfaceMeta = SURFACE_OPTIONS.find((o) => o.id === surface) || SURFACE_OPTIONS[0];

  const handleConnectSheet = async () => {
    setSheetFeedback(null);
    await onSaveSheetId(sheetInput);
    const cleaned = extractSheetIdFromInput(sheetInput);
    setSheetFeedback(
      cleaned
        ? 'Đã lưu Sheet ID và đang đồng bộ 3 tab (Tools, Prompts, Playbooks).'
        : 'Đã chuyển về bộ dữ liệu mặc định cài sẵn trong web.'
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await onImportBackup(file);
    setImportFeedback(res);
    e.target.value = '';
  };

  const sourceLabel =
    dataSource.source === 'sheet' || dataSource.source === 'cache'
      ? 'GOOGLE SHEETS'
      : dataSource.source === 'mixed'
      ? 'SHEET + MẶC ĐỊNH'
      : 'DỮ LIỆU SẴN CÓ';

  const sourceDotColor =
    dataSource.source === 'sheet' || dataSource.source === 'cache'
      ? '#137A58'
      : dataSource.source === 'mixed'
      ? '#D97706'
      : 'var(--ink-muted)';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Swiss Hairline Topbar */}
      <header
        className="no-print sticky top-0 z-40 h-[52px] sm:h-14 flex items-center"
        style={{
          background: 'var(--surface-base)',
          borderBottom: '1px solid var(--ink)',
        }}
      >
        <div className="swiss-wrap flex items-center justify-between gap-2 sm:gap-3 h-full">
          {/* Left: Return to CocoCode + Brand Glyph */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 h-full">
            <Link
              to="/"
              title="Quay lại CocoCode Python IDE"
              aria-label="Quay lại CocoCode"
              className="btn btn--outline !min-h-[34px] !py-1 !px-2 gap-1 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline mono text-[10px]">CocoCode</span>
            </Link>

            <button
              type="button"
              onClick={() => onSelectTab('tools')}
              className="flex items-center gap-2 shrink-0 cursor-pointer text-left h-full"
            >
              <span
                className="grid grid-cols-2 grid-rows-2 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] shrink-0"
                style={{ border: '1px solid var(--ink)' }}
                aria-hidden="true"
              >
                <span style={{ background: 'var(--ink)' }} />
                <span style={{ background: 'var(--surface-elevated)' }} />
                <span style={{ background: 'var(--accent)' }} />
                <span style={{ background: 'var(--accent-secondary)' }} />
              </span>
              <span className="leading-none">
                <span
                  className="block font-display font-bold text-[13px] sm:text-[14px] tracking-[-0.02em] uppercase"
                  style={{ color: 'var(--ink)' }}
                >
                  AI HUB
                </span>
                <span
                  className="hidden sm:block mono text-[9px] uppercase tracking-[0.09em] mt-0.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  COCOCODE · THPT
                </span>
              </span>
            </button>
          </div>

          {/* Desktop Hairline Navigation */}
          <nav className="hidden lg:flex items-center h-full" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="relative h-full px-3.5 flex items-center gap-1.5 mono text-[11px] font-semibold uppercase tracking-[0.06em] whitespace-nowrap cursor-pointer"
                  style={{
                    color: isActive ? 'var(--ink)' : 'var(--ink-muted)',
                    background: isActive ? 'var(--surface-elevated)' : 'transparent',
                    borderLeft: '1px solid var(--rule)',
                  }}
                >
                  <span style={{ color: isActive ? 'var(--accent)' : 'var(--ink-muted)' }}>
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                  {item.id === 'prompts' && pinnedCount > 0 && (
                    <span
                      className="ml-0.5 px-1 text-[9.5px]"
                      style={{
                        background: 'var(--ink)',
                        color: 'var(--ink-inverse)',
                      }}
                    >
                      {pinnedCount}
                    </span>
                  )}
                  {isActive && (
                    <span
                      className="absolute bottom-0 inset-x-0 h-[2px]"
                      style={{ background: 'var(--accent)' }}
                    />
                  )}
                </button>
              );
            })}
            <span className="h-full" style={{ borderLeft: '1px solid var(--rule)' }} />
          </nav>

          {/* Right Controls: Mobile 1-tap controls / Desktop full strip */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              title="Tìm nhanh (Ctrl/Cmd + K)"
              aria-label="Tìm nhanh"
              className="btn btn--outline !min-h-[38px] sm:!min-h-0 !py-1.5 !px-2.5"
            >
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden xl:inline">⌘K</span>
            </button>

            <button
              type="button"
              onClick={openSettings}
              title="Cấu hình Google Sheets & Sao lưu JSON"
              aria-label="Cấu hình dữ liệu và sao lưu"
              className="btn btn--outline !min-h-[38px] sm:!min-h-0 !py-1.5 !px-2.5"
            >
              <Database className="w-4 h-4 sm:w-3.5 sm:h-3.5" style={{ color: 'var(--accent)' }} />
              <span className="hidden md:inline">SHEET</span>
            </button>

            {/* Mobile: compact 1-tap Surface Cycle button (fits comfortably at 360px) */}
            <button
              type="button"
              onClick={cycleSurface}
              title={`Đang dùng ${currentSurfaceMeta.label} — chạm để đổi bề mặt`}
              aria-label="Đổi màu bề mặt giấy"
              className="sm:hidden btn btn--outline !min-h-[38px] !py-1.5 !px-2 gap-1.5"
            >
              <span
                className="w-3 h-3 shrink-0"
                style={{
                  background: currentSurfaceMeta.swatch,
                  border: '1px solid var(--ink)',
                }}
              />
              <span className="mono text-[9.5px] font-bold">{currentSurfaceMeta.shortLabel}</span>
            </button>

            {/* Tablet / Desktop: 3-Surface Switcher */}
            <div
              className="hidden sm:flex items-center"
              style={{ border: '1px solid var(--rule-strong)', background: 'var(--surface-elevated)' }}
              role="group"
              aria-label="Chọn bề mặt giấy"
            >
              {SURFACE_OPTIONS.map((opt) => {
                const active = surface === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeSurface(opt.id)}
                    title={`Chuyển sang bề mặt ${opt.label}`}
                    className="flex items-center gap-1 px-2 py-1.5 mono text-[9.5px] font-semibold uppercase tracking-[0.04em] cursor-pointer"
                    style={{
                      background: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--ink-inverse)' : 'var(--ink-muted)',
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 shrink-0"
                      style={{
                        background: opt.swatch,
                        border: `1px solid ${active ? 'var(--ink-inverse)' : 'var(--rule-strong)'}`,
                      }}
                    />
                    <span className="hidden xl:inline">{opt.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 swiss-wrap py-4 sm:py-8 mobile-bottom-clearance">{children}</main>

      {/* Hairline Footer (Desktop) */}
      <footer
        className="no-print hidden lg:block"
        style={{
          borderTop: '1px solid var(--ink)',
          background: 'var(--surface-alt)',
        }}
      >
        <div className="swiss-wrap py-4 flex flex-wrap items-center justify-between gap-3 mono text-[10.5px] uppercase tracking-[0.06em]">
          <div className="flex items-center gap-3" style={{ color: 'var(--ink-soft)' }}>
            <span className="font-bold" style={{ color: 'var(--ink)' }}>
              AI STUDY HUB
            </span>
            <span>/</span>
            <span>KHÔNG CẦN ĐĂNG NHẬP · LƯU TRÊN TRÌNH DUYỆT · 0 VNĐ</span>
          </div>
          <div className="flex items-center gap-3" style={{ color: 'var(--ink-muted)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 shrink-0" style={{ background: sourceDotColor }} />
              <span style={{ color: 'var(--ink)' }}>{sourceLabel}</span>
            </span>
            {dataSource.lastSyncedAt && (
              <span>· {formatRelativeTime(dataSource.lastSyncedAt)}</span>
            )}
            <button
              type="button"
              onClick={openSettings}
              className="underline cursor-pointer font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              CẤU HÌNH
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (6 sharp cells with icons + safe-area) */}
      <nav
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 pb-safe"
        style={{
          background: 'var(--surface-base)',
          borderTop: '1px solid var(--ink)',
        }}
        aria-label="Điều hướng di động"
      >
        <div className="grid grid-cols-6 min-h-[56px]">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="relative flex flex-col items-center justify-center gap-1 cursor-pointer min-w-0 py-1.5 px-0.5"
                style={{
                  borderLeft: idx > 0 ? '1px solid var(--rule)' : undefined,
                  background: isActive ? 'var(--surface-elevated)' : 'transparent',
                  color: isActive ? 'var(--ink)' : 'var(--ink-muted)',
                }}
              >
                {isActive && (
                  <span
                    className="absolute top-0 inset-x-0 h-[2px]"
                    style={{ background: 'var(--accent)' }}
                  />
                )}
                <span className="relative">
                  <Icon className="w-4 h-4" />
                  {item.id === 'prompts' && pinnedCount > 0 && (
                    <span
                      className="absolute -top-1.5 -right-2.5 px-1 mono text-[8px] font-bold leading-tight"
                      style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }}
                    >
                      {pinnedCount}
                    </span>
                  )}
                </span>
                <span
                  className="mono text-[9px] uppercase tracking-[0.01em] truncate max-w-full font-semibold leading-none"
                  style={{ color: isActive ? 'var(--ink)' : 'var(--ink-muted)' }}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Settings / Google Sheets & Backup Modal (Full-screen on mobile) */}
      {settingsOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5"
          style={{ background: 'rgba(18, 18, 16, 0.58)' }}
          onClick={() => setSettingsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Nguồn dữ liệu Google Sheets và sao lưu"
            className="swiss-frame--ink w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden"
            style={{ maxWidth: 'min(640px, 100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="hidden sm:block crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--tr" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--bl" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--br" aria-hidden="true" />

            <div
              className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 shrink-0"
              style={{ borderBottom: '1px solid var(--ink)', background: 'var(--surface-alt)' }}
            >
              <div className="eyebrow min-w-0">
                <span className="eyebrow-dot" />
                <span className="truncate" style={{ color: 'var(--ink)' }}>
                  GOOGLE SHEETS &amp; SAO LƯU
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="btn btn--outline !min-h-[38px] !p-2 shrink-0"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-4 sm:p-5 space-y-5 overflow-y-auto min-w-0 pb-safe">
              {/* Sync Status */}
              <div
                className="p-4 space-y-3"
                style={{ border: '1px solid var(--rule-strong)', background: 'var(--surface-base)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="mono text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
                      Trạng thái đồng bộ
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 mono text-[10.5px] font-bold"
                        style={{ border: '1px solid var(--ink)', color: 'var(--ink)' }}
                      >
                        <span className="w-2 h-2" style={{ background: sourceDotColor }} />
                        {sourceLabel}
                      </span>
                      {dataSource.lastSyncedAt && (
                        <span className="mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          {formatRelativeTime(dataSource.lastSyncedAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRefreshData()}
                    disabled={dataSource.isLoading}
                    className="btn btn--outline"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dataSource.isLoading ? 'animate-spin' : ''}`} />
                    <span>Cập nhật</span>
                  </button>
                </div>

                {dataSource.tabStatus && (
                  <div
                    className="grid grid-cols-3"
                    style={{ borderTop: '1px solid var(--rule)', borderLeft: '1px solid var(--rule)' }}
                  >
                    {(['tools', 'prompts', 'playbooks'] as const).map((tab) => (
                      <div
                        key={tab}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 px-2.5 py-2 mono text-[10px] sm:text-[10.5px] uppercase"
                        style={{
                          borderRight: '1px solid var(--rule)',
                          borderBottom: '1px solid var(--rule)',
                          background: 'var(--surface-elevated)',
                        }}
                      >
                        <span style={{ color: 'var(--ink-soft)' }}>{tab}</span>
                        <span
                          className="font-bold"
                          style={{
                            color:
                              dataSource.tabStatus?.[tab] === 'sheet'
                                ? '#137A58'
                                : 'var(--ink-muted)',
                          }}
                        >
                          {dataSource.tabStatus?.[tab] === 'sheet' ? 'SHEET' : 'LOCAL'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {dataSource.error && (
                  <div
                    className="flex items-start gap-2 text-xs p-2.5"
                    style={{
                      border: '1px solid var(--accent)',
                      background: 'var(--accent-soft)',
                      color: 'var(--ink)',
                    }}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                    <span>{dataSource.error} (Web vẫn tự dùng dữ liệu sẵn có.)</span>
                  </div>
                )}
              </div>

              {/* Sheet ID Config */}
              <div className="space-y-2.5">
                <div className="mono text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--ink)' }}>
                  01 / Kết nối Google Sheets (Tùy chọn)
                </div>
                <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                  Tạo 1 file Google Sheets gồm 3 tab{' '}
                  <code className="px-1 py-0.5" style={{ background: 'var(--surface-alt)', border: '1px solid var(--rule)' }}>
                    Tools
                  </code>
                  ,{' '}
                  <code className="px-1 py-0.5" style={{ background: 'var(--surface-alt)', border: '1px solid var(--rule)' }}>
                    Prompts
                  </code>
                  ,{' '}
                  <code className="px-1 py-0.5" style={{ background: 'var(--surface-alt)', border: '1px solid var(--rule)' }}>
                    Playbooks
                  </code>{' '}
                  (bật quyền <em>“Bất kỳ ai có liên kết đều xem được”</em>), rồi dán link hoặc Sheet ID:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={sheetInput}
                    onChange={(e) => setSheetInput(e.target.value)}
                    placeholder="Dán link Google Sheets hoặc Sheet ID..."
                    className="swiss-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={handleConnectSheet}
                    disabled={dataSource.isLoading}
                    className="btn btn--primary shrink-0"
                  >
                    Lưu &amp; Đồng bộ
                  </button>
                </div>
                {sheetFeedback && (
                  <p className="text-xs flex items-center gap-1.5" style={{ color: '#137A58' }}>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{sheetFeedback}</span>
                  </p>
                )}
                {dataSource.sheetId && (
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(dataSource.sheetId)}/edit`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 mono text-[11px] uppercase underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    <span>Mở Google Sheets đang kết nối</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Backup / Restore */}
              <div className="pt-4 space-y-2.5" style={{ borderTop: '1px solid var(--rule)' }}>
                <div className="mono text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--ink)' }}>
                  02 / Sao lưu tiến độ cá nhân (.json)
                </div>
                <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                  Mang toàn bộ Prompt cá nhân, bộ Flashcard/Quiz và Checklist đề cương giữa điện thoại và máy tính.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button type="button" onClick={onExportBackup} className="btn btn--outline">
                    <Download className="w-3.5 h-3.5" />
                    <span>Xuất sao lưu (.json)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn--outline"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Nhập sao lưu</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                {importFeedback && (
                  <p
                    className="text-xs flex items-center gap-1.5"
                    style={{ color: importFeedback.ok ? '#137A58' : 'var(--accent)' }}
                  >
                    {importFeedback.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{importFeedback.message}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
