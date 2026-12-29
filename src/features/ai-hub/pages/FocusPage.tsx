import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ClipboardPaste,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { PomodoroStats, PromptItem, SubjectOutline } from '../types';
import { playChime } from '../utils/sound';
import { THPT_SUBJECTS } from '../utils/promptVars';
import { formatIndex } from '../utils/uiMeta';

interface FocusPageProps {
  outlines: SubjectOutline[];
  onSaveOutlines: (outlines: SubjectOutline[]) => void;
  pomodoroStats: PomodoroStats;
  onCompleteSession: (minutes: number) => void;
  pinnedPrompts: PromptItem[];
  onOpenPrompt: (prompt: PromptItem) => void;
}

export const FocusPage: React.FC<FocusPageProps> = ({
  outlines,
  onSaveOutlines,
  pomodoroStats,
  onCompleteSession,
  pinnedPrompts,
  onOpenPrompt,
}) => {
  const [workMins, setWorkMins] = useState(25);
  const [breakMins, setBreakMins] = useState(5);
  const [phase, setPhase] = useState<'work' | 'break'>('work');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [newSubject, setNewSubject] = useState<string>('Toán');
  const [newTitle, setNewTitle] = useState('');
  const [pasteModalOutlineId, setPasteModalOutlineId] = useState<string | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (soundOn) playChime();
          if (phase === 'work') {
            onCompleteSession(workMins);
            setPhase('break');
            return breakMins * 60;
          } else {
            setPhase('work');
            return workMins * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, phase, workMins, breakMins, soundOn, onCompleteSession]);

  const applyPreset = (w: number, b: number) => {
    setIsRunning(false);
    setWorkMins(w);
    setBreakMins(b);
    setPhase('work');
    setSecondsLeft(w * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft((phase === 'work' ? workMins : breakMins) * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const totalSec = (phase === 'work' ? workMins : breakMins) * 60;
  const progressPct = totalSec > 0 ? Math.min(100, ((totalSec - secondsLeft) / totalSec) * 100) : 0;

  const handleAddOutline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created: SubjectOutline = {
      id: `outline-${Date.now().toString(36)}`,
      subject: newSubject,
      title: newTitle.trim(),
      tasks: [],
      createdAt: new Date().toISOString(),
    };
    onSaveOutlines([created, ...outlines]);
    setNewTitle('');
  };

  const handleDeleteOutline = (id: string) => {
    onSaveOutlines(outlines.filter((o) => o.id !== id));
  };

  const handleToggleTask = (outlineId: string, taskId: string) => {
    onSaveOutlines(
      outlines.map((o) =>
        o.id === outlineId
          ? { ...o, tasks: o.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
          : o
      )
    );
  };

  const handleDeleteTask = (outlineId: string, taskId: string) => {
    onSaveOutlines(
      outlines.map((o) =>
        o.id === outlineId ? { ...o, tasks: o.tasks.filter((t) => t.id !== taskId) } : o
      )
    );
  };

  const handleAddTask = (outlineId: string) => {
    const text = (newTaskInputs[outlineId] || '').trim();
    if (!text) return;
    onSaveOutlines(
      outlines.map((o) =>
        o.id === outlineId
          ? {
              ...o,
              tasks: [...o.tasks, { id: `t-${Date.now().toString(36)}`, text, done: false }],
            }
          : o
      )
    );
    setNewTaskInputs((prev) => ({ ...prev, [outlineId]: '' }));
  };

  const handleImportPasteTasks = () => {
    if (!pasteModalOutlineId || !pasteText.trim()) return;
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim().replace(/^[-*•□☐✓✔\d.)]+\s*/, '').trim())
      .filter((l) => l.length > 1);
    if (lines.length === 0) return;

    const newTasks = lines.map((text, idx) => ({
      id: `pt-${Date.now().toString(36)}-${idx}`,
      text,
      done: false,
    }));

    onSaveOutlines(
      outlines.map((o) => (o.id === pasteModalOutlineId ? { ...o, tasks: [...o.tasks, ...newTasks] } : o))
    );
    setPasteText('');
    setPasteModalOutlineId(null);
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 space-y-1.5" style={{ borderBottom: '1px solid var(--ink)' }}>
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          <span>05 / GÓC TẬP TRUNG &amp; CHECKLIST ĐỀ CƯƠNG</span>
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em]" style={{ color: 'var(--ink)' }}>
          Đồng hồ Pomodoro &amp; bảng kiểm tiến độ ôn tập
        </h1>
        <p className="text-[13.5px]" style={{ color: 'var(--ink-soft)' }}>
          Dán trực tiếp đề cương gạch đầu dòng từ AI thành danh sách kiểm để theo dõi từng buổi học.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Braun/Swiss Horology Timer + Outlines */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Timer Frame */}
          <div className="swiss-frame--ink p-4 sm:p-6 space-y-4 sm:space-y-5">
            <span className="hidden sm:block crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--tr" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--bl" aria-hidden="true" />
            <span className="hidden sm:block crosshair crosshair--br" aria-hidden="true" />

            <div className="flex flex-wrap items-center justify-between gap-2 pb-3" style={{ borderBottom: '1px solid var(--rule)' }}>
              <div className="flex items-center gap-2 mono text-[11px] font-bold uppercase tracking-[0.08em]">
                <span
                  className="w-2 h-2 shrink-0"
                  style={{ background: phase === 'work' ? 'var(--accent)' : '#137A58' }}
                />
                <span style={{ color: 'var(--ink)' }}>
                  {phase === 'work' ? 'PHIÊN TẬP TRUNG' : 'NGHỈ GIẢI LAO'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-1 mono text-[10.5px] font-semibold uppercase"
                  style={{ border: '1px solid var(--rule-strong)', background: 'var(--surface-base)', color: 'var(--ink)' }}
                >
                  HÔM NAY: {pomodoroStats.completedSessions} PHIÊN / {pomodoroStats.totalMinutes}P
                </span>
                <button
                  type="button"
                  onClick={() => setSoundOn((v) => !v)}
                  className="btn btn--outline !p-1.5"
                  title={soundOn ? 'Tắt chuông báo' : 'Bật chuông báo'}
                >
                  {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Massive Upright Monospace Clock + 60-Tick Horology Scale */}
            <div className="text-center py-2 space-y-4">
              <div
                className="mono font-bold tracking-[-0.04em] leading-none"
                style={{ fontSize: 'clamp(52px, 11vw, 84px)', color: 'var(--ink)' }}
              >
                {mm}:{ss}
              </div>

              {/* 60-division Swiss Ruler Progress */}
              <div className="max-w-lg mx-auto space-y-1.5">
                <div className="flex items-end justify-between h-3 gap-[2px]" aria-hidden="true">
                  {Array.from({ length: 60 }).map((_, i) => {
                    const filled = ((i + 1) / 60) * 100 <= progressPct;
                    const isMajor = i % 5 === 0;
                    return (
                      <span
                        key={i}
                        className="flex-1"
                        style={{
                          height: isMajor ? '100%' : '55%',
                          background: filled
                            ? phase === 'work'
                              ? 'var(--accent)'
                              : '#137A58'
                            : 'var(--rule-strong)',
                        }}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between mono text-[9.5px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                  <span>00</span>
                  <span>25</span>
                  <span>50</span>
                  <span>75</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-4" style={{ borderTop: '1px solid var(--rule)' }}>
              <div className="grid grid-cols-3 sm:flex items-center w-full sm:w-auto" style={{ border: '1px solid var(--rule-strong)' }}>
                {[
                  { label: '25/05', w: 25, b: 5 },
                  { label: '50/10', w: 50, b: 10 },
                  { label: '15/03', w: 15, b: 3 },
                ].map((preset, idx) => {
                  const active = workMins === preset.w && breakMins === preset.b;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset.w, preset.b)}
                      className="min-h-[42px] sm:min-h-0 px-3 py-1.5 mono text-[11px] sm:text-[10.5px] font-semibold uppercase cursor-pointer"
                      style={{
                        borderLeft: idx > 0 ? '1px solid var(--rule)' : undefined,
                        background: active ? 'var(--ink)' : 'var(--surface-base)',
                        color: active ? 'var(--ink-inverse)' : 'var(--ink-soft)',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button type="button" onClick={resetTimer} className="btn btn--outline !min-h-[48px] sm:!min-h-0 !px-3.5" title="Đặt lại">
                  <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                </button>
                <button type="button" onClick={() => setIsRunning((r) => !r)} className="btn btn--primary flex-1 sm:flex-initial !min-h-[48px] sm:!min-h-0">
                  {isRunning ? <Pause className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
                  <span>{isRunning ? 'Tạm dừng' : 'Bắt đầu'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Add New Subject Outline */}
          <form onSubmit={handleAddOutline} className="swiss-frame p-3 flex flex-col sm:flex-row gap-2">
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="swiss-input sm:w-36"
            >
              {THPT_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Thêm đề cương mới (VD: Ôn giữa kỳ I - Chương 1 & 2)..."
              className="swiss-input flex-1"
            />
            <button type="submit" className="btn btn--primary shrink-0">
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm</span>
            </button>
          </form>

          {/* Outline Lists */}
          <div className="space-y-4">
            {outlines.map((outline, oi) => {
              const doneCount = outline.tasks.filter((t) => t.done).length;
              const pct = outline.tasks.length ? Math.round((doneCount / outline.tasks.length) * 100) : 0;

              return (
                <div key={outline.id} className="swiss-frame--ink p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="mono text-[10.5px] uppercase tracking-[0.06em] flex items-center gap-2">
                        <span className="font-bold" style={{ color: 'var(--accent)' }}>
                          {formatIndex(oi)} / {outline.subject}
                        </span>
                        <span style={{ color: 'var(--ink-muted)' }}>
                          · {doneCount}/{outline.tasks.length} ({pct}%)
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base" style={{ color: 'var(--ink)' }}>
                        {outline.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPasteModalOutlineId(outline.id);
                          setPasteText('');
                        }}
                        className="btn btn--outline !py-1.5 !px-2.5"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5" style={{ color: '#137A58' }} />
                        <span>Dán từ AI</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOutline(outline.id)}
                        className="btn btn--outline !p-1.5"
                        title="Xóa đề cương"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="h-[2px] w-full" style={{ background: 'var(--rule)' }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, background: pct === 100 ? '#137A58' : 'var(--ink)' }}
                    />
                  </div>

                  <div style={{ borderTop: '1px solid var(--rule)' }}>
                    {outline.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-start gap-1.5 py-1.5 sm:py-2 group"
                        style={{ borderBottom: '1px solid var(--rule)' }}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleTask(outline.id, task.id)}
                          aria-label={task.done ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành'}
                          className="w-9 h-9 -ml-2 shrink-0 flex items-center justify-center cursor-pointer"
                        >
                          <span
                            className="w-[18px] h-[18px] flex items-center justify-center"
                            style={{
                              border: `1px solid ${task.done ? '#137A58' : 'var(--ink)'}`,
                              background: task.done ? '#137A58' : 'transparent',
                              color: '#FAF7F0',
                            }}
                          >
                            {task.done && <Check className="w-3 h-3" />}
                          </span>
                        </button>
                        <span
                          onClick={() => handleToggleTask(outline.id, task.id)}
                          className="flex-1 text-[13.5px] cursor-pointer leading-snug pt-1.5"
                          style={{
                            color: task.done ? 'var(--ink-muted)' : 'var(--ink)',
                            textDecoration: task.done ? 'line-through' : 'none',
                          }}
                        >
                          {task.text}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(outline.id, task.id)}
                          className="opacity-60 sm:opacity-40 sm:group-hover:opacity-100 p-2 cursor-pointer"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTaskInputs[outline.id] || ''}
                      onChange={(e) =>
                        setNewTaskInputs((prev) => ({ ...prev, [outline.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTask(outline.id);
                        }
                      }}
                      placeholder="Thêm 1 đầu mục ôn tập…"
                      className="swiss-input flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddTask(outline.id)}
                      className="btn btn--outline shrink-0"
                    >
                      Thêm
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sticky Pinned Prompts Column */}
        <aside className="lg:col-span-4 swiss-frame--ink p-5 space-y-3.5 lg:sticky lg:top-20">
          <div className="flex items-center gap-2 pb-2.5" style={{ borderBottom: '1px solid var(--ink)' }}>
            <Bookmark className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
              PROMPT ĐÃ GHIM ({String(pinnedPrompts.length).padStart(2, '0')})
            </span>
          </div>
          <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
            Truy cập nhanh các prompt thường dùng mà không rời khỏi đồng hồ Pomodoro.
          </p>

          {pinnedPrompts.length === 0 ? (
            <div
              className="p-4 text-[12px] text-center"
              style={{ border: '1px dashed var(--rule-strong)', color: 'var(--ink-muted)' }}
            >
              Chưa ghim prompt nào. Nhấn biểu tượng dấu trang ở Thư viện Prompt để thêm.
            </div>
          ) : (
            <div style={{ borderTop: '1px solid var(--rule)' }}>
              {pinnedPrompts.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenPrompt(p)}
                  className="w-full py-3 px-2 text-left cursor-pointer transition-colors hover:bg-[var(--surface-alt)]"
                  style={{ borderBottom: '1px solid var(--rule)' }}
                >
                  <div className="mono text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                    {formatIndex(idx)} / {p.subjects.join(', ')}
                  </div>
                  <div className="font-display font-semibold text-[13.5px] mt-0.5 leading-snug" style={{ color: 'var(--ink)' }}>
                    {p.title}
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* Paste Outline Modal */}
      {pasteModalOutlineId && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(18, 18, 16, 0.62)' }}
          onClick={() => setPasteModalOutlineId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Dán nhanh đề cương từ AI"
            className="swiss-frame--ink w-full max-h-[90dvh] flex flex-col overflow-hidden"
            style={{ maxWidth: 'min(520px, 100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ borderBottom: '1px solid var(--ink)', background: 'var(--surface-alt)' }}
            >
              <span className="eyebrow" style={{ color: 'var(--ink)' }}>
                <span className="eyebrow-dot" />
                DÁN NHANH ĐỀ CƯƠNG TỪ AI
              </span>
              <button
                type="button"
                onClick={() => setPasteModalOutlineId(null)}
                className="btn btn--ghost !p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-[12.5px]" style={{ color: 'var(--ink-soft)' }}>
                Copy danh sách gạch đầu dòng từ NotebookLM / Gemini / ChatGPT rồi dán vào đây — mỗi dòng tự tách thành 1 mục checklist.
              </p>
              <textarea
                rows={7}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={'- Ôn lại công thức tính đạo hàm cơ bản\n- Phân biệt cực đại và cực tiểu\n- Làm 10 câu trắc nghiệm nhận biết'}
                className="swiss-input mono text-[12px]"
              />
            </div>
            <div
              className="px-5 py-3 flex justify-end gap-2"
              style={{ borderTop: '1px solid var(--ink)', background: 'var(--surface-alt)' }}
            >
              <button type="button" onClick={() => setPasteModalOutlineId(null)} className="btn btn--outline">
                Hủy
              </button>
              <button
                type="button"
                onClick={handleImportPasteTasks}
                disabled={!pasteText.trim()}
                className="btn btn--primary"
              >
                Tách thành checklist
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
