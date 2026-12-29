import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type { PromptCategory, PromptItem, ToolItem, UserPrompt } from '../types';
import { extractVariables, THPT_SUBJECTS } from '../utils/promptVars';
import { formatIndex, PROMPT_CATEGORY_META } from '../utils/uiMeta';

interface PromptsPageProps {
  tools: ToolItem[];
  prompts: PromptItem[];
  userPrompts: UserPrompt[];
  pinnedIds: string[];
  initialFilter?: { toolId?: string; category?: PromptCategory } | null;
  onClearInitialFilter: () => void;
  onOpenPrompt: (prompt: PromptItem) => void;
  onTogglePin: (promptId: string) => void;
  onSaveUserPrompt: (prompt: Omit<UserPrompt, 'id' | 'isCustom' | 'updatedAt'> & { id?: string }) => void;
  onDeleteUserPrompt: (id: string) => void;
}

type SubTab = 'library' | 'pinned' | 'personal';

export const PromptsPage: React.FC<PromptsPageProps> = ({
  tools,
  prompts,
  userPrompts,
  pinnedIds,
  initialFilter,
  onClearInitialFilter,
  onOpenPrompt,
  onTogglePin,
  onSaveUserPrompt,
  onDeleteUserPrompt,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('library');
  const [search, setSearch] = useState('');
  const [selectedTool, setSelectedTool] = useState<string>('all');
  const [selectedCat, setSelectedCat] = useState<'all' | PromptCategory>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Personal Prompt Editor Modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [formTitle, setFormTitle] = useState('');
  const [formToolId, setFormToolId] = useState('gemini');
  const [formCategory, setFormCategory] = useState<PromptCategory>('outline');
  const [formSubjects, setFormSubjects] = useState('Tất cả');
  const [formGrades, setFormGrades] = useState('10, 11, 12');
  const [formTemplate, setFormTemplate] = useState('');
  const [formTips, setFormTips] = useState('');

  useEffect(() => {
    if (initialFilter) {
      setSubTab('library');
      setSelectedTool(initialFilter.toolId || 'all');
      setSelectedCat(initialFilter.category || 'all');
      onClearInitialFilter();
    }
  }, [initialFilter, onClearInitialFilter]);

  const toolMap = useMemo(() => {
    const m: Record<string, ToolItem> = {};
    tools.forEach((t) => (m[t.id] = t));
    return m;
  }, [tools]);

  const allPrompts = useMemo(() => [...userPrompts, ...prompts], [userPrompts, prompts]);

  const filteredList = useMemo(() => {
    const base: PromptItem[] =
      subTab === 'library'
        ? prompts
        : subTab === 'personal'
        ? userPrompts
        : allPrompts.filter((p) => pinnedIds.includes(p.id));

    const q = search.trim().toLowerCase();
    return base.filter((p) => {
      if (selectedTool !== 'all' && p.tool_id !== selectedTool) return false;
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (selectedSubject !== 'all') {
        const hasAll = p.subjects.some((s) => s.toLowerCase() === 'tất cả');
        const hasSubj = p.subjects.some((s) => s.toLowerCase() === selectedSubject.toLowerCase());
        if (!hasAll && !hasSubj) return false;
      }
      if (selectedGrade !== 'all' && !p.grades.includes(selectedGrade)) return false;
      if (q) {
        const hay = `${p.title} ${p.template} ${p.subjects.join(' ')} ${p.tips ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    subTab,
    prompts,
    userPrompts,
    allPrompts,
    pinnedIds,
    selectedTool,
    selectedCat,
    selectedSubject,
    selectedGrade,
    search,
  ]);

  const secondaryFilterCount =
    (selectedTool !== 'all' ? 1 : 0) +
    (selectedSubject !== 'all' ? 1 : 0) +
    (selectedGrade !== 'all' ? 1 : 0);

  const hasFilters = search !== '' || selectedCat !== 'all' || secondaryFilterCount > 0;

  const resetFilters = () => {
    setSearch('');
    setSelectedTool('all');
    setSelectedCat('all');
    setSelectedSubject('all');
    setSelectedGrade('all');
  };

  const openNewEditor = () => {
    setEditingId(undefined);
    setFormTitle('');
    setFormToolId(tools[0]?.id || 'gemini');
    setFormCategory('outline');
    setFormSubjects('Tất cả');
    setFormGrades('10, 11, 12');
    setFormTemplate(
      'Đóng vai giáo viên {{mon_hoc}} lớp {{lop}}. Hãy giúp tôi ôn tập chủ đề "{{chu_de}}" gồm:\n1. Tóm tắt ý chính dễ nhớ.\n2. 3 lỗi sai hay gặp.'
    );
    setFormTips('');
    setEditorOpen(true);
  };

  const openEditEditor = (p: UserPrompt) => {
    setEditingId(p.id);
    setFormTitle(p.title);
    setFormToolId(p.tool_id);
    setFormCategory(p.category);
    setFormSubjects(p.subjects.join(', '));
    setFormGrades(p.grades.join(', '));
    setFormTemplate(p.template);
    setFormTips(p.tips || '');
    setEditorOpen(true);
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formTemplate.trim()) return;
    onSaveUserPrompt({
      id: editingId,
      title: formTitle.trim(),
      tool_id: formToolId,
      category: formCategory,
      subjects: formSubjects
        .split(/[,;]/)
        .map((s) => s.trim())
        .filter(Boolean),
      grades: formGrades
        .split(/[,;]/)
        .map((g) => g.trim())
        .filter(Boolean),
      template: formTemplate.trim(),
      tips: formTips.trim() || undefined,
      featured: false,
    });
    setEditorOpen(false);
    setSubTab('personal');
  };

  const detectedEditorVars = useMemo(() => extractVariables(formTemplate), [formTemplate]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Editorial Header */}
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-4"
        style={{ borderBottom: '1px solid var(--ink)' }}
      >
        <div className="space-y-1">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>02 / THƯ VIỆN PROMPT TƯƠNG TÁC</span>
          </div>
          <h1
            className="font-display font-bold text-xl sm:text-3xl tracking-[-0.025em]"
            style={{ color: 'var(--ink)' }}
          >
            Điền nhanh biến số &amp; mở thẳng công cụ AI
          </h1>
          <p className="hidden sm:block text-[13.5px]" style={{ color: 'var(--ink-soft)' }}>
            Mỗi thẻ tự động nhận diện biến {'{{mon_hoc}}'}, {'{{lop}}'}, {'{{chu_de}}'} để tạo biểu mẫu nhập liệu nhanh.
          </p>
        </div>

        <button type="button" onClick={openNewEditor} className="btn btn--primary w-full sm:w-auto shrink-0">
          <Plus className="w-3.5 h-3.5" />
          <span>Tạo prompt cá nhân</span>
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          className="grid grid-cols-3 w-full sm:w-auto sm:flex items-center"
          style={{ border: '1px solid var(--rule-strong)' }}
        >
          {(
            [
              { id: 'library', label: `THƯ VIỆN (${String(prompts.length).padStart(2, '0')})` },
              { id: 'pinned', label: `ĐÃ GHIM (${String(pinnedIds.length).padStart(2, '0')})` },
              { id: 'personal', label: `CÁ NHÂN (${String(userPrompts.length).padStart(2, '0')})` },
            ] as const
          ).map((t, idx) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className="px-2 sm:px-4 py-2.5 sm:py-2 mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.03em] sm:tracking-[0.06em] whitespace-nowrap cursor-pointer text-center min-w-0"
                style={{
                  borderLeft: idx > 0 ? '1px solid var(--rule)' : undefined,
                  background: active ? 'var(--ink)' : 'var(--surface-elevated)',
                  color: active ? 'var(--ink-inverse)' : 'var(--ink-soft)',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 mono text-[11px] font-semibold uppercase cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </div>

      {/* MOBILE Compact Filter Bar (< lg) */}
      <div className="lg:hidden space-y-2.5">
        <div className="flex gap-2">
          <div
            className="flex-1 flex items-center min-w-0"
            style={{ border: '1px solid var(--rule-strong)', background: 'var(--surface-elevated)' }}
          >
            <Search className="w-4 h-4 ml-3 shrink-0" style={{ color: 'var(--ink-muted)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm từ khóa prompt…"
              className="w-full px-2.5 py-2.5 bg-transparent focus:outline-none"
              style={{ color: 'var(--ink)' }}
            />
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className={mobileFiltersOpen || secondaryFilterCount > 0 ? 'btn btn--primary shrink-0 !px-3.5' : 'btn btn--outline shrink-0 !px-3.5'}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>LỌC{secondaryFilterCount > 0 ? ` (${secondaryFilterCount})` : ''}</span>
          </button>
        </div>

        {/* Single-row swipeable skill chips */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5">
          {(
            [
              { id: 'all', label: 'TẤT CẢ' },
              { id: 'notebooklm', label: 'NLM' },
              { id: 'pdf', label: 'PDF' },
              { id: 'outline', label: 'ĐỀ CƯƠNG' },
              { id: 'image', label: 'TẠO ẢNH' },
              { id: 'exam', label: 'LUYỆN ĐỀ' },
            ] as const
          ).map((chip) => {
            const active = selectedCat === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSelectedCat(chip.id)}
                className="px-3 py-2 shrink-0 mono text-[10.5px] font-semibold uppercase tracking-[0.05em] cursor-pointer"
                style={{
                  border: `1px solid ${active ? 'var(--ink)' : 'var(--rule-strong)'}`,
                  background: active ? 'var(--ink)' : 'var(--surface-elevated)',
                  color: active ? 'var(--ink-inverse)' : 'var(--ink-soft)',
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Collapsible Secondary Filters */}
        {mobileFiltersOpen && (
          <div
            className="p-3 grid grid-cols-1 gap-2.5"
            style={{ border: '1px solid var(--ink)', background: 'var(--surface-elevated)' }}
          >
            <select value={selectedTool} onChange={(e) => setSelectedTool(e.target.value)} className="swiss-input">
              <option value="all">Công cụ: Tất cả</option>
              {tools.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="swiss-input">
              <option value="all">Môn học: Tất cả</option>
              {THPT_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select value={selectedGrade} onChange={(e) => setSelectedGrade(e.target.value)} className="swiss-input">
              <option value="all">Khối lớp: 10–12</option>
              <option value="10">Lớp 10</option>
              <option value="11">Lớp 11</option>
              <option value="12">Lớp 12</option>
            </select>
          </div>
        )}
      </div>

      {/* DESKTOP Exposed 5-Column Filter Bar (lg+) */}
      <div
        className="hidden lg:grid grid-cols-5"
        style={{
          borderTop: '1px solid var(--rule-strong)',
          borderLeft: '1px solid var(--rule-strong)',
          background: 'var(--surface-elevated)',
        }}
      >
        <div
          className="relative flex items-center"
          style={{ borderRight: '1px solid var(--rule-strong)', borderBottom: '1px solid var(--rule-strong)' }}
        >
          <Search className="w-3.5 h-3.5 ml-3 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Từ khóa…"
            className="w-full px-2.5 py-2.5 bg-transparent mono text-[12px] focus:outline-none"
            style={{ color: 'var(--ink)' }}
          />
        </div>

        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value as 'all' | PromptCategory)}
          className="px-3 py-2.5 bg-transparent mono text-[11.5px] focus:outline-none cursor-pointer"
          style={{
            borderRight: '1px solid var(--rule-strong)',
            borderBottom: '1px solid var(--rule-strong)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">Kỹ năng: Tất cả</option>
          <option value="notebooklm">NLM / NotebookLM</option>
          <option value="pdf">PDF / Phân tích tài liệu</option>
          <option value="outline">OUT / Soạn đề cương</option>
          <option value="image">IMG / Tạo hình ảnh</option>
          <option value="exam">EXM / Luyện đề &amp; Quiz</option>
        </select>

        <select
          value={selectedTool}
          onChange={(e) => setSelectedTool(e.target.value)}
          className="px-3 py-2.5 bg-transparent mono text-[11.5px] focus:outline-none cursor-pointer"
          style={{
            borderRight: '1px solid var(--rule-strong)',
            borderBottom: '1px solid var(--rule-strong)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">Công cụ: Tất cả</option>
          {tools.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="px-3 py-2.5 bg-transparent mono text-[11.5px] focus:outline-none cursor-pointer"
          style={{
            borderRight: '1px solid var(--rule-strong)',
            borderBottom: '1px solid var(--rule-strong)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">Môn học: Tất cả</option>
          {THPT_SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value)}
          className="px-3 py-2.5 bg-transparent mono text-[11.5px] focus:outline-none cursor-pointer"
          style={{
            borderRight: '1px solid var(--rule-strong)',
            borderBottom: '1px solid var(--rule-strong)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">Khối lớp: 10–12</option>
          <option value="10">Lớp 10</option>
          <option value="11">Lớp 11</option>
          <option value="12">Lớp 12</option>
        </select>
      </div>

      {/* Cards Exposed Grid */}
      {filteredList.length === 0 ? (
        <div
          className="p-10 sm:p-12 text-center space-y-3"
          style={{ border: '1px dashed var(--rule-strong)', background: 'var(--surface-elevated)' }}
        >
          <div className="font-display font-bold text-base" style={{ color: 'var(--ink)' }}>
            {subTab === 'pinned'
              ? 'Chưa có prompt nào được ghim'
              : subTab === 'personal'
              ? 'Kho Prompt cá nhân đang trống'
              : 'Không tìm thấy prompt phù hợp bộ lọc'}
          </div>
          <p className="text-[13px] max-w-md mx-auto" style={{ color: 'var(--ink-muted)' }}>
            {subTab === 'pinned'
              ? 'Nhấn nút dấu trang trên các thẻ prompt thường dùng để ghim lên đầu.'
              : subTab === 'personal'
              ? 'Tự tạo prompt riêng (hỗ trợ {{mon_hoc}}, {{chu_de}}) hoặc lưu bản sao từ Thư viện chung.'
              : 'Thử xóa bớt bộ lọc hoặc rút ngắn từ khóa tìm kiếm.'}
          </p>
          {subTab === 'personal' && (
            <button type="button" onClick={openNewEditor} className="btn btn--primary">
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo prompt đầu tiên</span>
            </button>
          )}
        </div>
      ) : (
        <div className="swiss-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredList.map((p, idx) => {
            const cat = PROMPT_CATEGORY_META[p.category];
            const tool = toolMap[p.tool_id];
            const isPinned = pinnedIds.includes(p.id);
            const vars = extractVariables(p.template);

            return (
              <article
                key={p.id}
                className="swiss-cell flex flex-col justify-between hover:bg-[var(--surface-alt)]"
              >
                <div className="p-4 sm:p-5 space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--rule)' }}>
                    <div className="flex flex-wrap items-center gap-1.5 mono text-[10.5px] font-semibold uppercase min-w-0">
                      <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
                        <span className="w-2 h-2 shrink-0" style={{ background: cat.pigment }} />
                        <span style={{ color: 'var(--ink-muted)' }}>{formatIndex(idx)}</span>
                        <span>{cat.code}</span>
                      </span>
                      {tool && (
                        <span className="truncate" style={{ color: 'var(--ink-muted)' }}>
                          · {tool.name.replace('Google ', '').replace(' (Magic Media)', '')}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onTogglePin(p.id)}
                      title={isPinned ? 'Bỏ ghim' : 'Ghim prompt'}
                      className="p-1.5 -mr-1 cursor-pointer shrink-0"
                      style={{ color: isPinned ? 'var(--accent)' : 'var(--ink-muted)' }}
                    >
                      {isPinned ? <BookmarkCheck className="w-[18px] h-[18px] sm:w-4 sm:h-4" /> : <Bookmark className="w-[18px] h-[18px] sm:w-4 sm:h-4" />}
                    </button>
                  </div>

                  <h3
                    onClick={() => onOpenPrompt(p)}
                    className="font-display font-bold text-[15px] sm:text-[15.5px] leading-snug cursor-pointer"
                    style={{ color: 'var(--ink)' }}
                  >
                    {p.title}
                  </h3>

                  <div
                    className="p-3 mono text-[11.5px] leading-[1.58] line-clamp-3 sm:line-clamp-4 whitespace-pre-line"
                    style={{
                      background: 'var(--surface-base)',
                      border: '1px solid var(--rule)',
                      color: 'var(--ink-soft)',
                    }}
                  >
                    {p.template}
                  </div>

                  <div className="mono text-[10px] uppercase tracking-[0.04em] flex flex-wrap gap-x-2 gap-y-1" style={{ color: 'var(--ink-muted)' }}>
                    <span>
                      MÔN: {p.subjects.slice(0, 3).join(', ')}
                      {p.subjects.length > 3 ? '…' : ''}
                    </span>
                    <span>·</span>
                    <span>LỚP {p.grades.join('/')}</span>
                    {vars.length > 0 && (
                      <>
                        <span>·</span>
                        <span style={{ color: 'var(--accent)' }}>{vars.length} BIẾN</span>
                      </>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-stretch"
                  style={{ borderTop: '1px solid var(--rule)', background: 'var(--surface-base)' }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenPrompt(p)}
                    className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 mono text-[10.5px] font-semibold uppercase tracking-[0.06em] cursor-pointer hover:bg-[var(--ink)] hover:text-[var(--ink-inverse)]"
                    style={{ color: 'var(--ink)' }}
                  >
                    <span>Tùy chỉnh &amp; copy</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {p.isCustom && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditEditor(p as UserPrompt)}
                        title="Sửa prompt"
                        className="px-3.5 flex items-center justify-center cursor-pointer hover:bg-[var(--surface-alt)]"
                        style={{ borderLeft: '1px solid var(--rule)', color: 'var(--ink-soft)' }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteUserPrompt(p.id)}
                        title="Xóa prompt"
                        className="px-3.5 flex items-center justify-center cursor-pointer hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                        style={{ borderLeft: '1px solid var(--rule)', color: 'var(--ink-soft)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Personal Prompt Modal (Full-screen on mobile) */}
      {editorOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5"
          style={{ background: 'rgba(18, 18, 16, 0.62)' }}
          onClick={() => setEditorOpen(false)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Chỉnh sửa Prompt cá nhân' : 'Thêm Prompt mới'}
            onSubmit={handleSaveEditor}
            onClick={(e) => e.stopPropagation()}
            className="swiss-frame--ink w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden"
            style={{ maxWidth: 'min(680px, 100%)' }}
          >
            <span className="hidden sm:block crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--tr" aria-hidden="true" />

            <div
              className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-2 shrink-0"
              style={{ borderBottom: '1px solid var(--ink)', background: 'var(--surface-alt)' }}
            >
              <span className="eyebrow min-w-0" style={{ color: 'var(--ink)' }}>
                <span className="eyebrow-dot" />
                <span className="truncate">{editingId ? 'SỬA PROMPT CÁ NHÂN' : 'THÊM PROMPT CÁ NHÂN'}</span>
              </span>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="btn btn--outline !min-h-[38px] !p-2 shrink-0"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-4 sm:p-5 space-y-4 overflow-y-auto">
              <div className="space-y-1">
                <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
                  Tên Prompt *
                </label>
                <input
                  required
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="VD: Ôn nhanh công thức Vật lí chương Điện xoay chiều"
                  className="swiss-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
                    Công cụ AI đi kèm
                  </label>
                  <select value={formToolId} onChange={(e) => setFormToolId(e.target.value)} className="swiss-input">
                    {tools.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
                    Nhóm kỹ năng
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PromptCategory)}
                    className="swiss-input"
                  >
                    <option value="notebooklm">NLM / NotebookLM</option>
                    <option value="pdf">PDF / Phân tích tài liệu</option>
                    <option value="outline">OUT / Soạn đề cương</option>
                    <option value="image">IMG / Tạo hình ảnh</option>
                    <option value="exam">EXM / Luyện đề &amp; Quiz</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
                    Môn học
                  </label>
                  <input
                    type="text"
                    value={formSubjects}
                    onChange={(e) => setFormSubjects(e.target.value)}
                    placeholder="Tất cả"
                    className="swiss-input"
                  />
                </div>
                <div className="space-y-1">
                  <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
                    Khối lớp
                  </label>
                  <input
                    type="text"
                    value={formGrades}
                    onChange={(e) => setFormGrades(e.target.value)}
                    placeholder="10, 11, 12"
                    className="swiss-input"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
                  Nội dung Prompt * (dùng {'{{ten_bien}}'})
                </label>
                <textarea
                  required
                  rows={6}
                  value={formTemplate}
                  onChange={(e) => setFormTemplate(e.target.value)}
                  className="swiss-input mono text-[12px]"
                />
                {detectedEditorVars.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 mono text-[10px]">
                    <span style={{ color: 'var(--ink-muted)' }}>BIẾN:</span>
                    {detectedEditorVars.map((v) => (
                      <code
                        key={v}
                        className="px-1.5 py-0.5"
                        style={{
                          background: 'var(--accent-soft)',
                          border: '1px solid var(--accent)',
                          color: 'var(--ink)',
                        }}
                      >
                        {`{{${v}}}`}
                      </code>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
                  Ghi chú sử dụng (tùy chọn)
                </label>
                <input
                  type="text"
                  value={formTips}
                  onChange={(e) => setFormTips(e.target.value)}
                  placeholder="VD: Nhớ dán kèm đề bài gốc..."
                  className="swiss-input"
                />
              </div>
            </div>

            <div
              className="px-4 sm:px-5 py-3 grid grid-cols-2 sm:flex sm:justify-end gap-2 shrink-0 pb-safe"
              style={{ borderTop: '1px solid var(--ink)', background: 'var(--surface-alt)' }}
            >
              <button type="button" onClick={() => setEditorOpen(false)} className="btn btn--outline">
                Hủy
              </button>
              <button type="submit" className="btn btn--primary">
                Lưu prompt
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
