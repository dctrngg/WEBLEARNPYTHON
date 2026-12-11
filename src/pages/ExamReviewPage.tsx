import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Shuffle,
  Target,
  XCircle,
} from "lucide-react";
import { TopNavigationBar } from "../components/layout/TopNavigationBar";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import {
  HK1_EXAM_TITLE,
  HK1_MCQ_QUESTIONS,
  HK1_TRUE_FALSE_QUESTIONS,
} from "../services/hk1ExamData";
import {
  HK1_EXAM_SET2_TITLE,
  HK1_SET2_MCQ_QUESTIONS,
  HK1_SET2_TRUE_FALSE_QUESTIONS,
} from "../services/hk1ExamSet2Data";

type ExamSetId = "set1" | "set2";
type SectionFilter = "all" | "part1" | "part2";

const EXAM_SETS = {
  set1: {
    id: "set1" as const,
    badgeVi: "ĐỀ 1 · ĐỀ CƯƠNG GỐC",
    badgeEn: "SET 1 · STUDY GUIDE",
    tabVi: "Đề 1: Đề cương gốc",
    tabEn: "Set 1: Study Guide",
    title: HK1_EXAM_TITLE,
    mcqs: HK1_MCQ_QUESTIONS,
    tfs: HK1_TRUE_FALSE_QUESTIONS,
  },
  set2: {
    id: "set2" as const,
    badgeVi: "ĐỀ 2 · LUYỆN TẬP MỚI",
    badgeEn: "SET 2 · EXTRA PRACTICE",
    tabVi: "Đề 2: Đề luyện tập mới",
    tabEn: "Set 2: Extra Practice",
    title: HK1_EXAM_SET2_TITLE,
    mcqs: HK1_SET2_MCQ_QUESTIONS,
    tfs: HK1_SET2_TRUE_FALSE_QUESTIONS,
  },
};

interface ExamProgressState {
  /** questionId -> selected original option index (0..3) */
  mcq: Record<string, number>;
  /** `${tfQuestionId}_${statementKey}` -> selected boolean */
  tf: Record<string, boolean>;
}

const EMPTY_PROGRESS: ExamProgressState = { mcq: {}, tf: {} };

function getStorageKey(examId: ExamSetId, uid?: string | null): string {
  const userPart = uid && uid.trim() ? uid.trim() : "guest";
  return examId === "set1"
    ? `chroma_hk1_exam_v1_${userPart}`
    : `chroma_hk1_exam_${examId}_v1_${userPart}`;
}

function loadProgress(key: string): ExamProgressState {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      mcq: parsed?.mcq && typeof parsed.mcq === "object" ? parsed.mcq : {},
      tf: parsed?.tf && typeof parsed.tf === "object" ? parsed.tf : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function saveProgress(key: string, state: ExamProgressState): void {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/** Deterministic option permutation per question when shuffle is enabled */
function getOptionOrder(qNum: number, seed: number): number[] {
  const base = [0, 1, 2, 3];
  if (seed === 0) return base;
  let s = (qNum * 2654435761 + seed * 1013904223) >>> 0;
  for (let i = base.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = base[i];
    base[i] = base[j];
    base[j] = tmp;
  }
  return base;
}

export const ExamReviewPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeSetId, setActiveSetId] = useState<ExamSetId>("set1");
  const activeSet = EXAM_SETS[activeSetId];
  const mcqList = activeSet.mcqs;
  const tfList = activeSet.tfs;
  const storageKey = getStorageKey(activeSetId, user?.uid);

  const [progress, setProgress] = useState<ExamProgressState>(() =>
    loadProgress(storageKey)
  );
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("all");
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [reviewWrongMcqIds, setReviewWrongMcqIds] = useState<string[] | null>(
    null
  );
  const [reviewWrongTfKeys, setReviewWrongTfKeys] = useState<string[] | null>(
    null
  );

  useEffect(() => {
    setProgress(loadProgress(storageKey));
    setReviewWrongMcqIds(null);
    setReviewWrongTfKeys(null);
    setSectionFilter("all");
  }, [storageKey]);

  const updateProgress = (
    updater: (prev: ExamProgressState) => ExamProgressState
  ) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(storageKey, next);
      return next;
    });
  };

  const handleSelectMcq = (qId: string, originalOptIdx: number) => {
    if (progress.mcq[qId] !== undefined) return;
    updateProgress((prev) => ({
      ...prev,
      mcq: { ...prev.mcq, [qId]: originalOptIdx },
    }));
  };

  const handleSelectTf = (tfKey: string, value: boolean) => {
    if (progress.tf[tfKey] !== undefined) return;
    updateProgress((prev) => ({
      ...prev,
      tf: { ...prev.tf, [tfKey]: value },
    }));
  };

  // Live statistics
  const stats = useMemo(() => {
    let mcqAnswered = 0;
    let mcqCorrect = 0;
    const wrongMcqIds: string[] = [];

    for (const q of mcqList) {
      const picked = progress.mcq[q.id];
      if (picked !== undefined) {
        mcqAnswered++;
        if (picked === q.correctIndex) mcqCorrect++;
        else wrongMcqIds.push(q.id);
      }
    }

    let tfAnswered = 0;
    let tfCorrect = 0;
    const wrongTfKeys: string[] = [];

    for (const q of tfList) {
      for (const st of q.statements) {
        const key = `${q.id}_${st.key}`;
        const picked = progress.tf[key];
        if (picked !== undefined) {
          tfAnswered++;
          if (picked === st.correct) tfCorrect++;
          else wrongTfKeys.push(key);
        }
      }
    }

    const totalItems = mcqList.length + tfList.length * 4;
    const totalAnswered = mcqAnswered + tfAnswered;
    const totalCorrect = mcqCorrect + tfCorrect;
    const totalWrong = wrongMcqIds.length + wrongTfKeys.length;
    const progressPct = Math.round((totalAnswered / totalItems) * 100);
    const accuracyPct =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    return {
      mcqTotal: mcqList.length,
      mcqAnswered,
      mcqCorrect,
      tfTotal: tfList.length * 4,
      tfAnswered,
      tfCorrect,
      totalItems,
      totalAnswered,
      totalCorrect,
      totalWrong,
      wrongMcqIds,
      wrongTfKeys,
      progressPct,
      accuracyPct,
    };
  }, [progress, mcqList, tfList]);

  const isReviewMode =
    reviewWrongMcqIds !== null || reviewWrongTfKeys !== null;

  const handleStartReviewWrong = () => {
    if (stats.totalWrong === 0) return;
    const mcqIds = [...stats.wrongMcqIds];
    const tfKeys = [...stats.wrongTfKeys];
    updateProgress((prev) => {
      const nextMcq = { ...prev.mcq };
      const nextTf = { ...prev.tf };
      mcqIds.forEach((id) => delete nextMcq[id]);
      tfKeys.forEach((k) => delete nextTf[k]);
      return { mcq: nextMcq, tf: nextTf };
    });
    setReviewWrongMcqIds(mcqIds);
    setReviewWrongTfKeys(tfKeys);
    setSectionFilter("all");
  };

  const handleExitReviewMode = () => {
    setReviewWrongMcqIds(null);
    setReviewWrongTfKeys(null);
  };

  const handleResetAll = () => {
    if (
      stats.totalAnswered > 5 &&
      !window.confirm(
        t(
          "Xóa toàn bộ đáp án đã chọn để làm lại từ đầu?",
          "Clear all selected answers and restart?"
        )
      )
    ) {
      return;
    }
    const empty: ExamProgressState = { mcq: {}, tf: {} };
    setProgress(empty);
    saveProgress(storageKey, empty);
    setReviewWrongMcqIds(null);
    setReviewWrongTfKeys(null);
  };

  const visibleMcq = useMemo(() => {
    if (sectionFilter === "part2") return [];
    if (isReviewMode) {
      const set = new Set(reviewWrongMcqIds || []);
      return mcqList.filter((q) => set.has(q.id));
    }
    return mcqList;
  }, [sectionFilter, isReviewMode, reviewWrongMcqIds, mcqList]);

  const visibleTf = useMemo(() => {
    if (sectionFilter === "part1") return [];
    if (isReviewMode) {
      const set = new Set(reviewWrongTfKeys || []);
      return tfList.filter((q) =>
        q.statements.some((st) => set.has(`${q.id}_${st.key}`))
      );
    }
    return tfList;
  }, [sectionFilter, isReviewMode, reviewWrongTfKeys, tfList]);

  const scrollToEl = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="min-h-screen bg-canvas text-primary flex flex-col">
      <TopNavigationBar
        breadcrumb={t(
          "Ôn tập Kiểm tra Học kì I · Tin học 10",
          "Semester 1 Exam Review · Grade 10 CS"
        )}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-5 pb-24 md:pb-6 space-y-4 sm:space-y-5">
        {/* Sticky Mobile Progress Strip */}
        <div className="sm:hidden sticky top-0 z-20 -mx-3 px-3 py-2 bg-surface/95 backdrop-blur border-b border-grid flex items-center justify-between gap-2 text-xs shadow-sm">
          <div className="flex items-center gap-2 font-semibold tabular-nums">
            <span className="text-secondary">{t("Tiến độ:", "Done:")}</span>
            <strong className="text-primary">
              {stats.totalAnswered}/{stats.totalItems}
            </strong>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              ✓ {stats.totalCorrect}
            </span>
            <span className="text-rose-500 font-bold">
              ✕ {stats.totalWrong}
            </span>
          </div>
          {stats.totalWrong > 0 && !isReviewMode && (
            <button
              type="button"
              onClick={handleStartReviewWrong}
              className="px-2.5 py-1 rounded-[7px] bg-danger-soft text-danger border border-danger/30 text-[11px] font-bold shrink-0"
            >
              🎯 {t(`Ôn ${stats.totalWrong} sai`, `${stats.totalWrong} wrong`)}
            </button>
          )}
        </div>

        {/* Exam Set Switcher (Đề 1 vs Đề 2) */}
        <section className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          {(["set1", "set2"] as const).map((setId) => {
            const meta = EXAM_SETS[setId];
            const isSel = activeSetId === setId;
            return (
              <button
                key={setId}
                type="button"
                onClick={() => setActiveSetId(setId)}
                className={`min-h-[44px] px-3 sm:px-4 rounded-[10px] border text-xs sm:text-sm font-bold flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 transition-all ${
                  isSel
                    ? "bg-brand text-on-brand border-brand shadow-card"
                    : "bg-surface text-secondary border-grid hover:border-brand hover:text-primary"
                }`}
              >
                <ClipboardCheck size={15} className="shrink-0" />
                <span className="truncate">{t(meta.tabVi, meta.tabEn)}</span>
                <span
                  className={`hidden sm:inline text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                    isSel ? "bg-white/20 text-white" : "bg-subtle text-muted"
                  }`}
                >
                  40 TN + 20 Đ/S
                </span>
              </button>
            );
          })}
        </section>

        {/* Hero / Header & Live Score Summary */}
        <section className="card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-brand">
                  <ClipboardCheck size={13} />
                  <span>{t(activeSet.badgeVi, activeSet.badgeEn)}</span>
                </span>
                <span className="text-xs text-muted font-medium">
                  {t(
                    "Chọn đáp án nào → hiện kết quả Đúng / Sai ngay lập tức",
                    "Instant right/wrong feedback on every choice"
                  )}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
                {activeSet.title}
              </h1>
              <p className="text-sm text-secondary">
                {t(
                  "Gồm Phần I (40 câu trắc nghiệm 4 lựa chọn) và Phần II (20 câu Đúng – Sai × 4 ý = 80 mệnh đề). Tiến độ tự lưu trên máy.",
                  "Part I (40 MCQs) + Part II (20 True/False × 4 statements = 80 items). Progress auto-saved locally."
                )}
              </p>
            </div>

            {/* Live stats pills */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="px-3.5 py-2 rounded-[10px] bg-subtle border border-grid text-xs space-y-1 min-w-[190px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-secondary font-semibold">
                    {t("Tiến độ:", "Progress:")}
                  </span>
                  <strong className="text-primary tabular-nums">
                    {stats.totalAnswered}/{stats.totalItems} ({stats.progressPct}%)
                  </strong>
                </div>
                <div className="h-2 bg-canvas border border-grid rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      stats.progressPct === 100 ? "bg-success" : "bg-brand"
                    }`}
                    style={{ width: `${stats.progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] pt-0.5 tabular-nums">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    ✓ {stats.totalCorrect} {t("đúng", "correct")}
                  </span>
                  <span className="text-rose-500 font-bold">
                    ✕ {stats.totalWrong} {t("sai", "wrong")}
                  </span>
                  <span className="text-muted">{stats.accuracyPct}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="pt-3 border-t border-grid flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            {/* Section Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap sm:flex-wrap pb-0.5 sm:pb-0">
              {(
                [
                  {
                    id: "all" as const,
                    label: t("Tất cả (60 câu)", "All (60)"),
                  },
                  {
                    id: "part1" as const,
                    label: t(
                      `Phần I: Trắc nghiệm (${stats.mcqAnswered}/${stats.mcqTotal})`,
                      `Part I: MCQ (${stats.mcqAnswered}/${stats.mcqTotal})`
                    ),
                  },
                  {
                    id: "part2" as const,
                    label: t(
                      `Phần II: Đúng – Sai (${stats.tfAnswered}/${stats.tfTotal} ý)`,
                      `Part II: T/F (${stats.tfAnswered}/${stats.tfTotal})`
                    ),
                  },
                ] as const
              ).map((tab) => {
                const active = !isReviewMode && sectionFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      handleExitReviewMode();
                      setSectionFilter(tab.id);
                    }}
                    className={`h-9 px-3 text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? "bg-brand text-on-brand border-brand"
                        : "bg-surface text-secondary border-grid hover:border-brand hover:text-primary"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Study Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShuffleSeed((s) => (s === 0 ? Date.now() : 0))}
                className={`btn btn-sm ${
                  shuffleSeed > 0 ? "btn-primary" : "btn-secondary"
                }`}
                title={t(
                  "Trộn thứ tự A/B/C/D ở Phần I để không bị học vẹt vị trí đáp án",
                  "Shuffle A/B/C/D options in Part I"
                )}
              >
                <Shuffle size={14} />
                <span>
                  {shuffleSeed > 0
                    ? t("Đang trộn đáp án", "Shuffled")
                    : t("Trộn đáp án A/B/C/D", "Shuffle options")}
                </span>
              </button>

              {isReviewMode ? (
                <button
                  type="button"
                  onClick={handleExitReviewMode}
                  className="btn btn-sm btn-secondary"
                >
                  ← {t("Xem toàn bộ đề cương", "Show all")}
                </button>
              ) : (
                stats.totalWrong > 0 && (
                  <button
                    type="button"
                    onClick={handleStartReviewWrong}
                    className="btn btn-sm bg-danger-soft text-danger border border-danger/30 hover:opacity-90"
                  >
                    <Target size={14} />
                    <span>
                      {t(
                        `Ôn lại ${stats.totalWrong} câu/ý sai`,
                        `Review ${stats.totalWrong} wrong`
                      )}
                    </span>
                  </button>
                )
              )}

              {stats.totalAnswered > 0 && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="btn btn-sm btn-ghost"
                >
                  <RotateCcw size={14} />
                  <span>{t("Làm lại", "Reset")}</span>
                </button>
              )}
            </div>
          </div>

          {/* Review Wrong Banner */}
          {isReviewMode && (
            <div className="p-3 rounded-[10px] bg-danger-soft border border-danger/30 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-danger">
                🎯{" "}
                {t(
                  "Đang ở chế độ ÔN LẠI CÁC CÂU LÀM SAI — hãy chọn lại đáp án để kiểm tra ngay!",
                  "Wrong-Answer Review Mode — retry your missed items below!"
                )}
              </span>
              <button
                type="button"
                onClick={handleExitReviewMode}
                className="text-xs font-bold text-primary hover:underline"
              >
                {t("Quay về toàn bộ đề cương →", "Back to full review →")}
              </button>
            </div>
          )}

          {/* Compact Question Navigator */}
          {!isReviewMode && (
            <details className="pt-2 border-t border-grid">
              <summary className="text-xs font-semibold text-secondary cursor-pointer select-none hover:text-primary">
                🗺️ {t("Bản đồ câu hỏi nhanh (bấm để nhảy tới câu bất kỳ)", "Quick Question Map")}
              </summary>
              <div className="mt-3 space-y-3">
                {sectionFilter !== "part2" && (
                  <div>
                    <div className="text-[11px] font-bold text-muted mb-1.5">
                      {t("Phần I — 40 câu Trắc nghiệm:", "Part I — 40 MCQs:")}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {mcqList.map((q) => {
                        const picked = progress.mcq[q.id];
                        const answered = picked !== undefined;
                        const ok = answered && picked === q.correctIndex;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => scrollToEl(`exam-${q.id}`)}
                            className={`w-8 h-7 text-[11px] font-bold border transition-colors ${
                              !answered
                                ? "bg-surface border-grid text-secondary hover:border-brand"
                                : ok
                                ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-600 dark:text-emerald-400"
                                : "bg-rose-500/15 border-rose-500/50 text-rose-500"
                            }`}
                          >
                            {q.num}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {sectionFilter !== "part1" && (
                  <div>
                    <div className="text-[11px] font-bold text-muted mb-1.5">
                      {t("Phần II — 20 câu Đúng/Sai:", "Part II — 20 True/False:")}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {tfList.map((q) => {
                        const answeredCnt = q.statements.filter(
                          (st) => progress.tf[`${q.id}_${st.key}`] !== undefined
                        ).length;
                        const correctCnt = q.statements.filter(
                          (st) =>
                            progress.tf[`${q.id}_${st.key}`] === st.correct
                        ).length;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => scrollToEl(`exam-${q.id}`)}
                            className={`px-2 h-7 text-[11px] font-bold border transition-colors ${
                              answeredCnt === 0
                                ? "bg-surface border-grid text-secondary hover:border-brand"
                                : answeredCnt === 4 && correctCnt === 4
                                ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-600 dark:text-emerald-400"
                                : answeredCnt === 4
                                ? "bg-amber-500/15 border-amber-500/50 text-amber-600 dark:text-amber-400"
                                : "bg-brand-soft border-brand/40 text-brand-text"
                            }`}
                          >
                            II.{q.num}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </details>
          )}
        </section>

        {/* =================================================================
            PHẦN I: 40 CÂU TRẮC NGHIỆM NHIỀU LỰA CHỌN
           ================================================================= */}
        {visibleMcq.length > 0 && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-[8px] bg-brand text-on-brand text-xs font-bold">
                  PHẦN I
                </span>
                <h2 className="text-base sm:text-lg font-bold text-primary">
                  {t(
                    "Trắc nghiệm nhiều lựa chọn (Chọn 1 đáp án đúng)",
                    "Part I: Multiple Choice (Select 1 answer)"
                  )}
                </h2>
              </div>
              <span className="text-xs text-secondary font-semibold tabular-nums">
                {t("Đúng:", "Correct:")}{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {stats.mcqCorrect}
                </strong>
                /{stats.mcqTotal}
              </span>
            </div>

            <div className="space-y-4">
              {visibleMcq.map((q) => {
                const pickedOrigIdx = progress.mcq[q.id];
                const isAnswered = pickedOrigIdx !== undefined;
                const isCorrect = isAnswered && pickedOrigIdx === q.correctIndex;
                const order = getOptionOrder(q.num, shuffleSeed);
                const correctDisplayPos = order.indexOf(q.correctIndex);
                const correctDisplayLetter = String.fromCharCode(
                  65 + correctDisplayPos
                );

                return (
                  <article
                    key={q.id}
                    id={`exam-${q.id}`}
                    className={`card p-4 sm:p-5 space-y-3 transition-colors ${
                      isAnswered
                        ? isCorrect
                          ? "border-emerald-500/50"
                          : "border-rose-500/50"
                        : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-[7px] border text-xs font-bold shrink-0 mt-0.5 ${
                            !isAnswered
                              ? "bg-brand-soft border-brand/30 text-brand-text"
                              : isCorrect
                              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                              : "bg-rose-500/15 border-rose-500/40 text-rose-500"
                          }`}
                        >
                          Câu {q.num}
                        </span>
                        <h3 className="text-[15px] sm:text-base font-bold text-primary leading-relaxed">
                          {q.question}
                        </h3>
                      </div>

                      {isAnswered && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                            isCorrect
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-500"
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <XCircle size={15} />
                          )}
                          <span>
                            {isCorrect
                              ? t("Chính xác", "Correct")
                              : t("Chưa đúng", "Wrong")}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {order.map((origIdx, displayIdx) => {
                        const letter = String.fromCharCode(65 + displayIdx);
                        const optText = q.options[origIdx];
                        const isThisSelected = pickedOrigIdx === origIdx;
                        const isThisCorrect = q.correctIndex === origIdx;

                        let optClass =
                          "border-grid bg-subtle/40 text-primary hover:border-brand hover:bg-brand-soft/40 cursor-pointer";
                        if (isAnswered) {
                          if (isThisCorrect) {
                            optClass =
                              "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold cursor-default";
                          } else if (isThisSelected && !isCorrect) {
                            optClass =
                              "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400 line-through cursor-default";
                          } else {
                            optClass =
                              "border-grid bg-surface/50 text-muted opacity-70 cursor-default";
                          }
                        }

                        return (
                          <button
                            key={origIdx}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => handleSelectMcq(q.id, origIdx)}
                            className={`p-3 min-h-[44px] border rounded-[10px] text-left flex items-start gap-2.5 text-sm leading-relaxed transition-colors ${optClass}`}
                          >
                            <span className="font-bold shrink-0">
                              {letter}.
                            </span>
                            <span className="flex-1">{optText}</span>
                            {isAnswered && isThisCorrect && (
                              <span className="font-bold text-emerald-500 shrink-0">
                                ✓
                              </span>
                            )}
                            {isAnswered && isThisSelected && !isCorrect && (
                              <span className="font-bold text-rose-500 shrink-0">
                                ✕
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`px-3.5 py-2.5 rounded-[9px] border text-xs sm:text-sm ${
                          isCorrect
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                            : "bg-rose-500/10 border-rose-500/30 text-primary"
                        }`}
                      >
                        {isCorrect ? (
                          <span className="font-semibold">
                            ✓ {t("Chính xác! Em đã chọn đúng đáp án.", "Correct!")}
                          </span>
                        ) : (
                          <span>
                            <strong className="text-rose-500">
                              ✕ {t("Chưa đúng.", "Incorrect.")}
                            </strong>{" "}
                            {t("Đáp án đúng là:", "Correct answer:")}{" "}
                            <strong className="text-emerald-600 dark:text-emerald-400">
                              {correctDisplayLetter}. {q.options[q.correctIndex]}
                            </strong>
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* =================================================================
            PHẦN II: 20 CÂU TRẮC NGHIỆM ĐÚNG - SAI (MỖI CÂU 4 Ý a, b, c, d)
           ================================================================= */}
        {visibleTf.length > 0 && (
          <section className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-[8px] bg-sky-600 text-white text-xs font-bold">
                  PHẦN II
                </span>
                <h2 className="text-base sm:text-lg font-bold text-primary">
                  {t(
                    "Trắc nghiệm Đúng – Sai (Chọn Đúng hoặc Sai cho từng ý a, b, c, d)",
                    "Part II: True / False (4 statements per question)"
                  )}
                </h2>
              </div>
              <span className="text-xs text-secondary font-semibold tabular-nums">
                {t("Đúng:", "Correct:")}{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {stats.tfCorrect}
                </strong>
                /{stats.tfTotal} {t("ý", "items")}
              </span>
            </div>

            <div className="space-y-4">
              {visibleTf.map((q) => {
                const reviewSet = isReviewMode
                  ? new Set(reviewWrongTfKeys || [])
                  : null;
                const shownStatements = reviewSet
                  ? q.statements.filter((st) =>
                      reviewSet.has(`${q.id}_${st.key}`)
                    )
                  : q.statements;

                const answeredInQ = q.statements.filter(
                  (st) => progress.tf[`${q.id}_${st.key}`] !== undefined
                ).length;
                const correctInQ = q.statements.filter(
                  (st) => progress.tf[`${q.id}_${st.key}`] === st.correct
                ).length;

                return (
                  <article
                    key={q.id}
                    id={`exam-${q.id}`}
                    className="card p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="px-2.5 py-0.5 rounded-[7px] border bg-sky-500/10 border-sky-500/40 text-sky-600 dark:text-sky-400 text-xs font-bold shrink-0 mt-0.5">
                          Câu {q.num}
                        </span>
                        <h3 className="text-[15px] sm:text-base font-bold text-primary leading-relaxed">
                          {q.stem}
                        </h3>
                      </div>

                      {answeredInQ > 0 && (
                        <span className="text-xs font-bold text-secondary shrink-0 tabular-nums">
                          {correctInQ}/{q.statements.length} {t("ý đúng", "ok")}
                        </span>
                      )}
                    </div>

                    <div className="divide-y divide-grid border border-grid rounded-[10px] overflow-hidden">
                      {shownStatements.map((st) => {
                        const tfKey = `${q.id}_${st.key}`;
                        const picked = progress.tf[tfKey];
                        const isAnswered = picked !== undefined;
                        const isCorrect = isAnswered && picked === st.correct;

                        return (
                          <div
                            key={st.key}
                            className={`p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                              !isAnswered
                                ? "bg-surface"
                                : isCorrect
                                ? "bg-emerald-500/5"
                                : "bg-rose-500/5"
                            }`}
                          >
                            <div className="flex-1 space-y-1">
                              <p className="text-sm text-primary leading-relaxed">
                                <strong className="text-brand-text mr-1.5">
                                  {st.key})
                                </strong>
                                {st.text}
                              </p>
                              {isAnswered && (
                                <p
                                  className={`text-xs font-semibold ${
                                    isCorrect
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : "text-rose-500"
                                  }`}
                                >
                                  {isCorrect
                                    ? t(
                                        `✓ Chính xác! Mệnh đề này là ${
                                          st.correct ? "ĐÚNG" : "SAI"
                                        }.`,
                                        `✓ Correct! (${st.correct ? "True" : "False"})`
                                      )
                                    : t(
                                        `✕ Chưa đúng — Đáp án đúng là ${
                                          st.correct ? "ĐÚNG" : "SAI"
                                        }.`,
                                        `✕ Incorrect — Answer is ${
                                          st.correct ? "True" : "False"
                                        }.`
                                      )}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {([true, false] as const).map((boolVal) => {
                                const isThisSelected = picked === boolVal;
                                const isThisCorrect = st.correct === boolVal;

                                let btnCls =
                                  "border-grid bg-subtle/50 text-secondary hover:border-brand hover:text-primary cursor-pointer";
                                if (isAnswered) {
                                  if (isThisCorrect) {
                                    btnCls =
                                      "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold cursor-default";
                                  } else if (isThisSelected && !isCorrect) {
                                    btnCls =
                                      "border-rose-500 bg-rose-500/15 text-rose-500 font-bold cursor-default";
                                  } else {
                                    btnCls =
                                      "border-grid bg-surface/40 text-muted opacity-50 cursor-default";
                                  }
                                }

                                return (
                                  <button
                                    key={String(boolVal)}
                                    type="button"
                                    disabled={isAnswered}
                                    onClick={() => handleSelectTf(tfKey, boolVal)}
                                    className={`h-11 min-w-[84px] flex-1 md:flex-initial px-3 border rounded-[8px] text-xs font-bold transition-colors ${btnCls}`}
                                  >
                                    {boolVal
                                      ? t("✓ Đúng", "✓ True")
                                      : t("✕ Sai", "✕ False")}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
