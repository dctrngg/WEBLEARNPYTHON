import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  FolderCode,
  ListChecks,
  type LucideIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Search,
  Terminal,
} from "lucide-react";
import { TopNavigationBar } from "../components/layout/TopNavigationBar";
import {
  CornerCrosshairs,
  CuttingMatBackdrop,
} from "../components/ui/AtelierPrimitives";
import { MarkdownRenderer } from "../components/ui/MarkdownRenderer";
import { PythonCheatSheetModal } from "../components/ui/PythonCheatSheetModal";
import { QuizSection } from "../components/ui/QuizSection";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import {
  PYTHON_CURRICULUM_LESSONS,
  LessonTopic,
} from "../services/curriculumData";
import {
  getAssignments,
  getUserSubmissions,
} from "../services/firestoreService";
import {
  getEffectiveQuizzes,
  getQuizzesByLessonId,
} from "../services/quizService";
import {
  loadQuizOverrides,
  QUIZ_OVERRIDES_EVENT,
} from "../services/quizOverridesService";
import {
  getLessonQuizStats,
  getQuizUserKey,
  QUIZ_PROGRESS_EVENT,
} from "../services/quizProgressStorage";
import { Assignment, Submission } from "../types/ide";
import {
  BCCK_MINI_PROJECTS,
  BcckSampleProject,
} from "../services/bcckSamplesData";

type LessonTab = "theory" | "quiz" | "exercises";
type SectionTab = "curriculum" | "all_exercises" | "bcck_samples";

export const BlueprintPage: React.FC = () => {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    PYTHON_CURRICULUM_LESSONS[0].id
  );
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [userSubmissions, setUserSubmissions] = useState<
    Record<string, Submission>
  >({});
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [activeSectionTab, setActiveSectionTab] = useState<SectionTab>(() =>
    searchParams.get("tab") === "samples" ? "bcck_samples" : "curriculum"
  );
  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    BCCK_MINI_PROJECTS[0].id
  );
  const [copiedBcckSample, setCopiedBcckSample] = useState(false);
  const [activeLessonTab, setActiveLessonTab] = useState<LessonTab>("theory");
  const [allExSearch, setAllExSearch] = useState("");
  const [allExLessonFilter, setAllExLessonFilter] = useState("ALL");
  const [copiedSample, setCopiedSample] = useState(false);
  const [quizProgressTick, setQuizProgressTick] = useState(0);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "samples") {
      setActiveSectionTab("bcck_samples");
    } else if (!tabParam) {
      setActiveSectionTab((prev) =>
        prev === "bcck_samples" ? "curriculum" : prev
      );
    }
  }, [searchParams]);

  const switchSectionTab = (next: SectionTab) => {
    setActiveSectionTab(next);
    if (next === "bcck_samples") {
      setSearchParams({ tab: "samples" }, { replace: true });
    } else if (searchParams.get("tab")) {
      setSearchParams({}, { replace: true });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeSample: BcckSampleProject =
    BCCK_MINI_PROJECTS.find((s) => s.id === selectedSampleId) ||
    BCCK_MINI_PROJECTS[0];

  const handleCopyBcckSample = () => {
    navigator.clipboard.writeText(activeSample.code);
    setCopiedBcckSample(true);
    setTimeout(() => setCopiedBcckSample(false), 1800);
  };

  const handleDownloadBcckSample = () => {
    const blob = new Blob([activeSample.code], {
      type: "text/x-python;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = activeSample.filename;
    link.click();
    URL.revokeObjectURL(url);
  };
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("chroma_py_curriculum_sidebar");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("chroma_py_curriculum_sidebar", String(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    async function loadData() {
      const list = await getAssignments();
      setAssignments(list);
      if (user) {
        const subs = await getUserSubmissions(user.uid, false);
        const map: Record<string, Submission> = {};
        subs.forEach((s) => {
          map[s.assignmentId] = s;
        });
        setUserSubmissions(map);
      }
    }
    loadData();
  }, [user]);

  useEffect(() => {
    loadQuizOverrides();
    const onQuizUpdated = () => setQuizProgressTick((v) => v + 1);
    window.addEventListener(QUIZ_PROGRESS_EVENT, onQuizUpdated);
    window.addEventListener(QUIZ_OVERRIDES_EVENT, onQuizUpdated);
    return () => {
      window.removeEventListener(QUIZ_PROGRESS_EVENT, onQuizUpdated);
      window.removeEventListener(QUIZ_OVERRIDES_EVENT, onQuizUpdated);
    };
  }, []);

  const quizUserKey = getQuizUserKey(user?.uid);
  const getQuizStatsForLesson = (lessonId: string) => {
    void quizProgressTick;
    return getLessonQuizStats(
      quizUserKey,
      lessonId,
      getQuizzesByLessonId(lessonId)
    );
  };

  const totalQuizAnswered = PYTHON_CURRICULUM_LESSONS.reduce(
    (acc, l) => acc + getQuizStatsForLesson(l.id).answered,
    0
  );
  const totalQuizCount = getEffectiveQuizzes().length;

  const activeLesson: LessonTopic =
    PYTHON_CURRICULUM_LESSONS.find((l) => l.id === selectedLessonId) ||
    PYTHON_CURRICULUM_LESSONS[0];

  const activeLessonIndex = PYTHON_CURRICULUM_LESSONS.findIndex(
    (l) => l.id === activeLesson.id
  );

  const getExercisesForLesson = (lessonId: string) =>
    assignments.filter((a) => a.lessonId === lessonId);

  const activeLessonExercises = getExercisesForLesson(activeLesson.id);
  const activeLessonQuizStats = getQuizStatsForLesson(activeLesson.id);
  const passedInActiveLesson = activeLessonExercises.filter(
    (a) => userSubmissions[a.id]?.status === "passed"
  ).length;

  const passedTotalCount = assignments.filter(
    (a) => userSubmissions[a.id]?.status === "passed"
  ).length;

  const overallCodePercent =
    assignments.length > 0
      ? Math.round((passedTotalCount / assignments.length) * 100)
      : 0;

  const selectLesson = (id: string) => {
    setSelectedLessonId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const switchLessonTab = (tab: LessonTab) => {
    setActiveLessonTab(tab);
    const bodyEl = document.getElementById("lesson-reading-body");
    if (bodyEl && window.scrollY > bodyEl.offsetTop - 80) {
      bodyEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getDifficultyLabel = (diff: Assignment["difficulty"]) => {
    if (diff === "Beginner") return t("Cơ bản", "Beginner");
    if (diff === "Intermediate") return t("Trung bình", "Intermediate");
    return t("Nâng cao", "Advanced");
  };

  const handleCopySample = () => {
    navigator.clipboard.writeText(activeLesson.sampleCode);
    setCopiedSample(true);
    setTimeout(() => setCopiedSample(false), 1800);
  };

  const filteredCatalogLessons = useMemo(() => {
    const q = allExSearch.trim().toLowerCase();
    return PYTHON_CURRICULUM_LESSONS.filter(
      (lesson) => allExLessonFilter === "ALL" || lesson.id === allExLessonFilter
    )
      .map((lesson) => {
        const list = assignments.filter((a) => {
          if (a.lessonId !== lesson.id) return false;
          if (!q) return true;
          return (
            a.title.toLowerCase().includes(q) ||
            a.id.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q)
          );
        });
        return { lesson, exercises: list };
      })
      .filter(({ exercises }) => exercises.length > 0 || !q);
  }, [assignments, allExLessonFilter, allExSearch]);

  const totalFilteredExercises = filteredCatalogLessons.reduce(
    (sum, g) => sum + g.exercises.length,
    0
  );

  const hasCatalogFilter =
    allExSearch.trim().length > 0 || allExLessonFilter !== "ALL";

  const activeLessonNumber = String(activeLessonIndex + 1).padStart(2, "0");
  const totalLessonsLabel = String(PYTHON_CURRICULUM_LESSONS.length).padStart(
    2,
    "0"
  );
  const lessonCodeDigits = activeLesson.code.replace(/[^0-9]/g, "") || activeLessonNumber;

  const lessonTabs: {
    id: LessonTab;
    index: string;
    label: string;
    meta?: string;
    icon: LucideIcon;
  }[] = [
    {
      id: "theory",
      index: "01",
      label: t("Lý thuyết", "Theory"),
      icon: BookOpen,
    },
    {
      id: "quiz",
      index: "02",
      label: t("Trắc nghiệm", "Quiz"),
      meta:
        activeLessonQuizStats.total > 0
          ? `${activeLessonQuizStats.answered}/${activeLessonQuizStats.total}`
          : undefined,
      icon: ListChecks,
    },
    {
      id: "exercises",
      index: "03",
      label: t("Bài tập", "Tasks"),
      meta: `${passedInActiveLesson}/${activeLessonExercises.length}`,
      icon: Code2,
    },
  ];

  return (
    <div className="relative min-h-screen text-primary flex flex-col pb-16 md:pb-0">
      <CuttingMatBackdrop />

      <div className="relative z-20">
        <TopNavigationBar
          breadcrumb={t(
            "Tin học 10 // lý thuyết & bài tập Python",
            "Grade 10 // Python theory & practice"
          )}
          engineState="ready"
          engineStatusText="CURRICULUM READY"
          studentProgressText={`${t("Đã hoàn thành", "Completed")}: ${passedTotalCount}/${assignments.length} ${t("bài tập", "exercises")}`}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
        />
      </div>

      <main className="relative z-10 flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-9">
        {/* ============================================================
            VIEW MODE 1: ATELIER SWISS 2-COLUMN EDITORIAL READER
            ============================================================ */}
        {activeSectionTab === "curriculum" && (
          <>
            {/* MOBILE STICKY HEADER (< lg) */}
            <div className="lg:hidden sticky top-0 z-20 -mx-3 mb-3 px-3 py-2 bg-surface border-b border-grid-strong space-y-2">
              {/* Row 1: Mode switcher + compact progress + IDE */}
              <div className="flex items-center justify-between gap-2">
                <div className="grid grid-cols-3 border border-grid-strong bg-subtle font-mono text-[10px] flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => switchSectionTab("curriculum")}
                    className="px-1.5 py-1.5 font-semibold uppercase tracking-[0.03em] bg-primary text-ink-inverse truncate"
                  >
                    01 {t("Học", "Learn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchSectionTab("all_exercises")}
                    className="px-1.5 py-1.5 font-semibold uppercase tracking-[0.03em] border-l border-grid-strong text-secondary truncate"
                  >
                    02 {assignments.length}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchSectionTab("bcck_samples")}
                    className="px-1.5 py-1.5 font-semibold uppercase tracking-[0.03em] border-l border-grid-strong text-secondary truncate"
                  >
                    03 {t("Mẫu", "Demo")}
                  </button>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-success font-semibold shrink-0">
                  {passedTotalCount}/{assignments.length}
                </span>
                <Link
                  to={
                    activeLessonExercises[0]
                      ? `/workspace/${activeLessonExercises[0].id}`
                      : "/workspace"
                  }
                  className="btn btn-primary btn-sm shrink-0"
                >
                  <Play size={12} strokeWidth={1.75} />
                  <span>IDE</span>
                </Link>
              </div>

              {/* Row 2: Compact lesson picker */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activeLessonIndex <= 0}
                  onClick={() =>
                    activeLessonIndex > 0 &&
                    selectLesson(
                      PYTHON_CURRICULUM_LESSONS[activeLessonIndex - 1].id
                    )
                  }
                  aria-label={t("Bài trước", "Previous lesson")}
                  className="h-9 w-9 shrink-0 bg-subtle border border-grid-strong text-primary disabled:opacity-35 grid place-items-center"
                >
                  <ChevronLeft size={16} strokeWidth={1.75} />
                </button>
                <select
                  value={activeLesson.id}
                  onChange={(e) => selectLesson(e.target.value)}
                  aria-label={t("Chọn bài học", "Select lesson")}
                  className="flex-1 min-w-0 h-9 px-2.5 bg-canvas border border-grid-strong text-primary text-xs font-semibold focus:outline-none focus:border-brand"
                >
                  {PYTHON_CURRICULUM_LESSONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.code} — {lang === "vi" ? l.titleVi : l.titleEn}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={
                    activeLessonIndex >= PYTHON_CURRICULUM_LESSONS.length - 1
                  }
                  onClick={() =>
                    activeLessonIndex < PYTHON_CURRICULUM_LESSONS.length - 1 &&
                    selectLesson(
                      PYTHON_CURRICULUM_LESSONS[activeLessonIndex + 1].id
                    )
                  }
                  aria-label={t("Bài tiếp", "Next lesson")}
                  className="h-9 w-9 shrink-0 bg-subtle border border-grid-strong text-primary disabled:opacity-35 grid place-items-center"
                >
                  <ChevronRight size={16} strokeWidth={1.75} />
                </button>
              </div>

              {/* Row 3: 3 focused lesson tabs */}
              <div className="grid grid-cols-3 border border-grid-strong bg-subtle font-mono text-[11px]">
                {lessonTabs.map((tab, idx) => {
                  const isActive = activeLessonTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchLessonTab(tab.id)}
                      className={`py-2 px-1.5 flex items-center justify-center gap-1 transition-colors truncate ${
                        idx > 0 ? "border-l border-grid-strong" : ""
                      } ${
                        isActive
                          ? "bg-primary text-ink-inverse font-semibold"
                          : "text-secondary hover:text-primary"
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.meta && (
                        <span
                          className={`tabular-nums text-[10px] ${
                            isActive ? "opacity-80" : "text-muted"
                          }`}
                        >
                          {tab.meta}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DESKTOP 2-COLUMN SWISS SHELL */}
            <section className="border border-grid-strong border-t-primary bg-transparent flex flex-col lg:flex-row min-h-[calc(100vh-8rem)]">
              {/* LEFT INDEX RAIL (276px–292px sticky on desktop) */}
              {sidebarOpen && (
                <aside
                  className="hidden lg:flex lg:w-[276px] xl:w-[292px] shrink-0 border-r border-grid-strong backdrop-blur-[2px] flex-col lg:sticky lg:top-14 lg:self-start lg:max-h-[calc(100vh-4.5rem)]"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--surface-elevated) 90%, transparent)",
                  }}
                >
                  {/* Rail Header */}
                  <div className="h-11 px-3.5 border-b border-grid-strong bg-subtle flex items-center justify-between gap-2 shrink-0">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary truncate">
                      {t("Mục lục", "Index")} · {totalLessonsLabel}{" "}
                      {t("bài", "mod")}
                    </span>
                    <button
                      type="button"
                      onClick={toggleSidebar}
                      className="h-7 w-7 grid place-items-center border border-transparent hover:border-grid-strong hover:bg-surface text-secondary hover:text-primary transition-colors shrink-0"
                      title={t(
                        "Thu gọn mục lục",
                        "Collapse lesson index"
                      )}
                      aria-label={t("Thu gọn mục lục", "Collapse lesson index")}
                    >
                      <PanelLeftClose size={15} strokeWidth={1.6} />
                    </button>
                  </div>

                  {/* Mode Switcher */}
                  <div className="grid grid-cols-3 border-b border-grid-strong bg-subtle font-mono text-[10px] shrink-0">
                    <button
                      type="button"
                      onClick={() => switchSectionTab("curriculum")}
                      className="py-2 px-1 font-semibold uppercase tracking-[0.03em] bg-primary text-ink-inverse text-center truncate"
                    >
                      01 {t("Học", "Learn")}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchSectionTab("all_exercises")}
                      className="py-2 px-1 font-semibold uppercase tracking-[0.03em] border-l border-grid-strong text-secondary hover:text-primary hover:bg-surface transition-colors text-center truncate"
                    >
                      02 {assignments.length}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchSectionTab("bcck_samples")}
                      className="py-2 px-1 font-semibold uppercase tracking-[0.03em] border-l border-grid-strong text-secondary hover:text-primary hover:bg-surface transition-colors text-center truncate"
                    >
                      03 {t("Mẫu", "Demo")}
                    </button>
                  </div>

                  {/* Compact Overall Progress Strip */}
                  <div className="px-3.5 py-2.5 border-b border-grid bg-canvas font-mono text-[11px] space-y-1.5 shrink-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-secondary">
                        Code{" "}
                        <strong className="text-success tabular-nums">
                          {passedTotalCount}/{assignments.length}
                        </strong>
                      </span>
                      {totalQuizCount > 0 && (
                        <span className="text-secondary">
                          TN{" "}
                          <strong className="text-brand-text tabular-nums">
                            {totalQuizAnswered}/{totalQuizCount}
                          </strong>
                        </span>
                      )}
                    </div>
                    <div className="w-full h-1 bg-subtle overflow-hidden">
                      <div
                        className="h-full bg-success transition-all duration-300"
                        style={{ width: `${overallCodePercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Ultra-Clean Lesson List */}
                  <nav
                    aria-label={t("Danh sách bài học", "Lesson list")}
                    className="flex-1 overflow-y-auto divide-y divide-grid"
                  >
                    {PYTHON_CURRICULUM_LESSONS.map((lesson, idx) => {
                      const isSelected = lesson.id === activeLesson.id;
                      const lessonAsgns = getExercisesForLesson(lesson.id);
                      const passedInLesson = lessonAsgns.filter(
                        (a) => userSubmissions[a.id]?.status === "passed"
                      ).length;
                      const allDone =
                        lessonAsgns.length > 0 &&
                        passedInLesson === lessonAsgns.length;
                      const quizStats = getQuizStatsForLesson(lesson.id);
                      const totalItems = lessonAsgns.length + quizStats.total;
                      const doneItems = passedInLesson + quizStats.answered;
                      const lessonPercent =
                        totalItems > 0
                          ? Math.round((doneItems / totalItems) * 100)
                          : 0;
                      const codeNum =
                        lesson.code.replace(/[^0-9]/g, "") ||
                        String(idx + 16);

                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => selectLesson(lesson.id)}
                          className={`w-full text-left px-3.5 py-2.5 transition-colors flex flex-col gap-1 border-l-2 ${
                            isSelected
                              ? "bg-subtle border-l-brand"
                              : "bg-surface hover:bg-subtle border-l-transparent"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                            <span
                              className={`font-bold tabular-nums ${
                                isSelected ? "text-brand-text" : "text-muted"
                              }`}
                            >
                              {codeNum}
                            </span>
                            <span
                              className={`tabular-nums inline-flex items-center gap-0.5 ${
                                allDone
                                  ? "text-success font-semibold"
                                  : passedInLesson > 0
                                  ? "text-primary font-medium"
                                  : "text-muted"
                              }`}
                            >
                              {allDone ? (
                                <Check size={12} strokeWidth={2.25} />
                              ) : (
                                `${passedInLesson}/${lessonAsgns.length}`
                              )}
                            </span>
                          </div>

                          <div
                            className={`text-[13px] leading-snug line-clamp-2 ${
                              isSelected
                                ? "font-bold text-primary"
                                : "font-medium text-primary"
                            }`}
                          >
                            {lang === "vi" ? lesson.titleVi : lesson.titleEn}
                          </div>

                          <div className="h-[2px] w-full bg-subtle mt-1 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                allDone ? "bg-success" : "bg-brand"
                              }`}
                              style={{ width: `${lessonPercent}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </nav>
                </aside>
              )}

              {/* RIGHT EDITORIAL CANVAS */}
              <div className="flex-1 min-w-0 flex flex-col bg-transparent">
                {/* 1. UNIFIED LESSON MASTHEAD (translucent over Cutting Mat) */}
                <header
                  className="relative px-5 sm:px-8 py-5 sm:py-6 border-b border-grid-strong"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--surface-base) 52%, transparent)",
                  }}
                >
                  <CornerCrosshairs />

                  {/* Meta eyebrow row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      {!sidebarOpen && (
                        <>
                          <button
                            type="button"
                            onClick={toggleSidebar}
                            className="hidden lg:inline-flex items-center gap-1.5 h-7 px-2.5 bg-surface border border-grid-strong text-primary hover:border-brand hover:text-brand-text font-semibold transition-colors"
                            title={t("Hiện mục lục", "Show lesson index")}
                          >
                            <PanelLeftOpen size={13} strokeWidth={1.6} />
                            <span>{t("Mục lục", "Index")}</span>
                          </button>
                          <select
                            value={activeLesson.id}
                            onChange={(e) => selectLesson(e.target.value)}
                            aria-label={t("Chọn nhanh bài học", "Quick jump lesson")}
                            className="hidden lg:block h-7 px-2 bg-surface border border-grid-strong text-primary text-[11px] font-sans font-medium focus:outline-none focus:border-brand"
                          >
                            {PYTHON_CURRICULUM_LESSONS.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.code} — {lang === "vi" ? l.titleVi : l.titleEn}
                              </option>
                            ))}
                          </select>
                        </>
                      )}
                      <span className="px-2 py-0.5 bg-brand text-white font-bold uppercase tracking-[0.06em]">
                        {activeLesson.code}
                      </span>
                      <span className="text-muted uppercase tracking-[0.08em] tabular-nums">
                        {t("Chuyên đề", "Module")} {activeLessonNumber} /{" "}
                        {totalLessonsLabel}
                      </span>
                      {!sidebarOpen && (
                        <button
                          type="button"
                          onClick={() => setActiveSectionTab("all_exercises")}
                          className="hidden lg:inline-flex items-center gap-1 h-7 px-2.5 bg-surface border border-grid-strong text-secondary hover:text-primary font-semibold transition-colors"
                        >
                          <span>
                            {t(
                              `Kho ${assignments.length} bài tập`,
                              `${assignments.length} Tasks`
                            )}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Title + concise 1-line summary + controls */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="min-w-0 max-w-3xl">
                      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] leading-tight text-primary">
                        {lang === "vi"
                          ? activeLesson.titleVi
                          : activeLesson.titleEn}
                      </h1>
                      <p className="text-sm text-secondary mt-1.5 leading-relaxed line-clamp-2">
                        {lang === "vi"
                          ? activeLesson.summaryVi
                          : activeLesson.summaryEn}
                      </p>
                    </div>

                    <div className="hidden lg:flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={activeLessonIndex <= 0}
                        onClick={() =>
                          activeLessonIndex > 0 &&
                          selectLesson(
                            PYTHON_CURRICULUM_LESSONS[activeLessonIndex - 1].id
                          )
                        }
                        title={t("Bài trước", "Previous lesson")}
                        aria-label={t("Bài trước", "Previous lesson")}
                        className="h-9 w-9 bg-surface border border-grid-strong text-primary hover:bg-subtle disabled:opacity-35 grid place-items-center transition-colors"
                      >
                        <ChevronLeft size={16} strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        disabled={
                          activeLessonIndex >=
                          PYTHON_CURRICULUM_LESSONS.length - 1
                        }
                        onClick={() =>
                          activeLessonIndex <
                            PYTHON_CURRICULUM_LESSONS.length - 1 &&
                          selectLesson(
                            PYTHON_CURRICULUM_LESSONS[activeLessonIndex + 1].id
                          )
                        }
                        title={t("Bài tiếp theo", "Next lesson")}
                        aria-label={t("Bài tiếp theo", "Next lesson")}
                        className="h-9 w-9 bg-surface border border-grid-strong text-primary hover:bg-subtle disabled:opacity-35 grid place-items-center transition-colors"
                      >
                        <ChevronRight size={16} strokeWidth={1.75} />
                      </button>
                      <Link
                        to={
                          activeLessonExercises[0]
                            ? `/workspace/${activeLessonExercises[0].id}`
                            : "/workspace"
                        }
                        className="btn btn-primary btn-sm h-9 px-3.5"
                      >
                        <Play size={13} strokeWidth={1.75} />
                        <span>{t("Mở IDE", "Open IDE")}</span>
                      </Link>
                    </div>
                  </div>
                </header>

                {/* 2. STICKY LESSON SUB-TABS (DESKTOP) */}
                <div
                  role="tablist"
                  aria-label={t("Nội dung bài học", "Lesson sections")}
                  className="hidden lg:flex items-center border-b border-grid-strong backdrop-blur-[2px] sticky top-0 z-10 font-mono text-xs"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--surface-elevated) 95%, transparent)",
                  }}
                >
                  {lessonTabs.map((tab, idx) => {
                    const Icon = tab.icon;
                    const isActive = activeLessonTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={isActive}
                        type="button"
                        onClick={() => switchLessonTab(tab.id)}
                        className={`h-11 px-5 flex items-center gap-2 uppercase tracking-[0.05em] transition-colors ${
                          idx > 0 ? "border-l border-grid" : ""
                        } ${
                          isActive
                            ? "bg-primary text-ink-inverse font-semibold"
                            : "bg-surface text-secondary hover:text-primary hover:bg-subtle"
                        }`}
                      >
                        <span
                          className={`text-[10px] tabular-nums ${
                            isActive ? "opacity-75" : "text-muted"
                          }`}
                        >
                          {tab.index}
                        </span>
                        <Icon size={14} strokeWidth={1.65} />
                        <span>{tab.label}</span>
                        {tab.meta && (
                          <span
                            className={`text-[11px] tabular-nums px-1.5 py-0.5 border ${
                              isActive
                                ? "border-white/25 text-ink-inverse"
                                : "border-grid bg-subtle text-primary"
                            }`}
                          >
                            {tab.meta}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <div className="flex-1" />
                  <span className="px-4 font-mono text-[10px] text-muted uppercase tracking-[0.1em] tabular-nums">
                    REF // PY10-{lessonCodeDigits}
                  </span>
                </div>

                {/* 3. FOCUSED READING BODY */}
                <div
                  id="lesson-reading-body"
                  className="flex-1 min-w-0 scroll-mt-24 lg:scroll-mt-12"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
                  }}
                >
                  {/* TAB 01: THEORY */}
                  {activeLessonTab === "theory" && (
                    <div className="px-5 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-9">
                      {/* Key Takeaways — flat exposed hairline grid */}
                      <section aria-labelledby="heading-takeaways">
                        <div
                          id="heading-takeaways"
                          className="eyebrow mb-3"
                        >
                          <span className="eyebrow-dot" />
                          <span>
                            {t("Trọng tâm cần nhớ", "Key takeaways")}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 bg-grid gap-[1px] border border-grid">
                          {activeLesson.keyPointsVi.map(
                            (pt: string, i: number) => (
                              <div
                                key={i}
                                className="bg-subtle p-4 text-sm text-primary leading-relaxed flex items-start gap-3"
                              >
                                <span className="font-mono text-xs text-brand-text font-bold tabular-nums shrink-0 mt-0.5">
                                  0{i + 1}.
                                </span>
                                <span>{pt}</span>
                              </div>
                            )
                          )}
                        </div>
                      </section>

                      {/* Detailed Theory Markdown — open canvas, comfortable measure */}
                      <section aria-labelledby="heading-theory">
                        <div id="heading-theory" className="eyebrow mb-4">
                          <span className="font-mono text-[11px] font-bold text-primary">
                            §
                          </span>
                          <span>
                            {t("Nội dung bài học", "Lesson content")}
                          </span>
                        </div>
                        <div className="max-w-[74ch]">
                          <MarkdownRenderer
                            content={
                              lang === "vi"
                                ? activeLesson.theoryMarkdownVi
                                : activeLesson.theoryMarkdownEn
                            }
                          />
                        </div>
                      </section>

                      {/* Code Example & Output — clean hairline split */}
                      <section aria-labelledby="heading-sample">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div
                            id="heading-sample"
                            className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary"
                          >
                            <Terminal size={14} strokeWidth={1.65} />
                            <span>
                              {t(
                                "Ví dụ Python minh họa",
                                "Python code example"
                              )}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopySample}
                            className="btn btn-secondary btn-sm h-8 px-3 font-mono text-[11px]"
                          >
                            {copiedSample ? (
                              <>
                                <Check size={13} strokeWidth={2} />
                                <span>{t("Đã sao chép", "Copied")}</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} strokeWidth={1.65} />
                                <span>{t("Sao chép code", "Copy code")}</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 bg-grid gap-[1px] border border-grid-strong font-mono text-sm">
                          <div className="md:col-span-7 bg-canvas p-4 sm:p-5 overflow-x-auto">
                            <div className="text-[11px] text-muted mb-2.5 pb-1.5 border-b border-grid flex items-center justify-between">
                              <span>vi_du_{activeLesson.id}.py</span>
                              <span>Python 3</span>
                            </div>
                            <pre className="text-primary text-xs sm:text-sm leading-relaxed whitespace-pre font-mono">
                              {activeLesson.sampleCode}
                            </pre>
                          </div>
                          <div className="md:col-span-5 bg-subtle p-4 sm:p-5 overflow-x-auto">
                            <div className="text-[11px] text-success mb-2.5 pb-1.5 border-b border-grid font-semibold uppercase tracking-[0.06em]">
                              {t("Output", "Console output")}
                            </div>
                            <pre className="text-success text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-mono">
                              {activeLesson.sampleOutput.join("\n")}
                            </pre>
                          </div>
                        </div>
                      </section>

                      {/* Next-Step Navigation Strip */}
                      <section className="pt-6 border-t border-grid flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                          {t("Bước tiếp theo", "Next step")}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => switchLessonTab("quiz")}
                            className="btn btn-secondary btn-sm h-9 px-3.5"
                          >
                            <ListChecks size={14} strokeWidth={1.65} />
                            <span>
                              {t(
                                `Làm ${activeLessonQuizStats.total} câu trắc nghiệm`,
                                `Take ${activeLessonQuizStats.total}-question quiz`
                              )}
                            </span>
                            <ArrowRight size={13} strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => switchLessonTab("exercises")}
                            className="btn btn-primary btn-sm h-9 px-3.5"
                          >
                            <Code2 size={14} strokeWidth={1.65} />
                            <span>
                              {t(
                                `Thực hành ${activeLessonExercises.length} bài tập`,
                                `Solve ${activeLessonExercises.length} exercises`
                              )}
                            </span>
                            <ArrowRight size={13} strokeWidth={1.75} />
                          </button>
                        </div>
                      </section>
                    </div>
                  )}

                  {/* TAB 02: INTERACTIVE QUIZ */}
                  {activeLessonTab === "quiz" && (
                    <div className="bg-surface">
                      <QuizSection
                        lessonId={activeLesson.id}
                        lessonCode={activeLesson.code}
                      />
                    </div>
                  )}

                  {/* TAB 03: LESSON EXERCISES */}
                  {activeLessonTab === "exercises" && (
                    <div className="p-5 sm:p-8 space-y-5">
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <div className="eyebrow mb-1.5">
                            <span className="eyebrow-dot" />
                            <span>
                              {t("Bài tập thực hành", "Practice exercises")} ·{" "}
                              {activeLesson.code}
                            </span>
                          </div>
                          <p className="text-sm text-secondary">
                            {t(
                              "Chọn một bài để mở trình soạn thảo Python và chấm điểm tự động.",
                              "Select an exercise to open the Python IDE and run automated grading."
                            )}
                          </p>
                        </div>
                        <span className="font-mono text-xs tabular-nums px-2.5 py-1 bg-subtle border border-grid-strong text-primary font-semibold">
                          {passedInActiveLesson}/{activeLessonExercises.length}{" "}
                          {t("đã đạt", "passed")}
                        </span>
                      </div>

                      {activeLessonExercises.length === 0 ? (
                        <div className="border border-grid p-10 text-center text-sm text-muted">
                          {t(
                            "Chuyên đề này chưa có bài tập thực hành.",
                            "No practice exercises for this lesson yet."
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 bg-grid gap-[1px] border border-grid-strong">
                          {activeLessonExercises.map((asgn) => {
                            const sub = userSubmissions[asgn.id];
                            const isPassed = sub?.status === "passed";
                            const isAttempted = Boolean(sub);

                            return (
                              <article
                                key={asgn.id}
                                className="bg-surface p-5 flex flex-col justify-between gap-4 hover:bg-subtle transition-colors"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] mb-2.5">
                                    <span
                                      className={`px-2 py-0.5 border font-semibold ${
                                        asgn.difficulty === "Beginner"
                                          ? "border-success/40 text-success bg-success/10"
                                          : asgn.difficulty === "Intermediate"
                                          ? "border-warn/40 text-warn bg-warn/10"
                                          : "border-brand/40 text-brand-text bg-brand/10"
                                      }`}
                                    >
                                      {getDifficultyLabel(asgn.difficulty)}
                                    </span>

                                    <span
                                      className={`px-2 py-0.5 border font-semibold ${
                                        isPassed
                                          ? "border-success/60 bg-success/10 text-success"
                                          : isAttempted
                                          ? "border-warn/60 bg-warn/10 text-warn"
                                          : "border-grid bg-subtle text-muted"
                                      }`}
                                    >
                                      {isPassed
                                        ? t("Đã đạt", "Passed")
                                        : isAttempted
                                        ? t("Đang làm", "In progress")
                                        : t("Chưa làm", "Todo")}
                                    </span>
                                  </div>

                                  <h3 className="text-base font-bold text-primary leading-snug mb-1.5">
                                    {asgn.title}
                                  </h3>

                                  <p className="text-xs sm:text-sm text-secondary line-clamp-2 leading-relaxed">
                                    {asgn.description
                                      .replace(/###|\*\*|`/g, "")
                                      .trim()}
                                  </p>
                                </div>

                                <div className="pt-3 border-t border-grid flex items-center justify-between gap-2 font-mono text-xs">
                                  <span className="text-muted text-[11px] tabular-nums">
                                    {asgn.testCases.length} test cases
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate(`/workspace/${asgn.id}`)
                                    }
                                    className={
                                      isPassed
                                        ? "btn btn-secondary btn-sm h-8 px-3"
                                        : "btn btn-primary btn-sm h-8 px-3"
                                    }
                                  >
                                    {isPassed ? (
                                      <>
                                        <RotateCcw size={12} strokeWidth={1.75} />
                                        <span>{t("Xem code", "Review")}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Play size={12} strokeWidth={1.75} />
                                        <span>{t("Làm bài", "Solve")}</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ============================================================
            VIEW MODE 2: SEARCHABLE CATALOG OF ALL 145 EXERCISES
            ============================================================ */}
        {activeSectionTab === "all_exercises" && (
          <section className="space-y-6">
            {/* Clean Filter Toolbar */}
            <div
              className="relative border border-grid-strong border-t-primary p-4 sm:p-5 space-y-4"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
              }}
            >
              <CornerCrosshairs />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="grid grid-cols-3 border border-grid-strong bg-subtle font-mono text-[11px] w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => switchSectionTab("curriculum")}
                    className="py-2 px-3 font-semibold uppercase tracking-[0.04em] text-secondary hover:text-primary hover:bg-surface transition-colors text-center truncate"
                  >
                    01 {t("Bài học", "Lessons")}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchSectionTab("all_exercises")}
                    className="py-2 px-3 font-semibold uppercase tracking-[0.04em] border-l border-grid-strong bg-primary text-ink-inverse text-center truncate"
                  >
                    02 {assignments.length} {t("Bài tập", "Tasks")}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchSectionTab("bcck_samples")}
                    className="py-2 px-3 font-semibold uppercase tracking-[0.04em] border-l border-grid-strong text-secondary hover:text-primary hover:bg-surface transition-colors text-center truncate"
                  >
                    03 {t("Mẫu BCCK", "Samples")}
                  </button>
                </div>

                <div className="font-mono text-xs tabular-nums flex items-center gap-3 text-secondary">
                  <span>
                    {t("Hiển thị", "Showing")}{" "}
                    <strong className="text-primary">
                      {totalFilteredExercises}
                    </strong>
                    /{assignments.length}
                  </span>
                  <span className="text-grid-strong">|</span>
                  <span>
                    {t("Đã đạt", "Passed")}{" "}
                    <strong className="text-success">
                      {passedTotalCount}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-6 relative">
                  <Search
                    size={14}
                    strokeWidth={1.65}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                  />
                  <input
                    type="text"
                    value={allExSearch}
                    onChange={(e) => setAllExSearch(e.target.value)}
                    placeholder={t(
                      "Tìm tên bài hoặc mã bài (VD: 19.6)...",
                      "Search title or ID (e.g. 19.6)..."
                    )}
                    className="w-full h-9 pl-9 pr-3 bg-canvas border border-grid-strong text-primary text-xs focus:outline-none focus:border-brand"
                  />
                </div>
                <div className="sm:col-span-4">
                  <select
                    value={allExLessonFilter}
                    onChange={(e) => setAllExLessonFilter(e.target.value)}
                    aria-label={t("Lọc theo chuyên đề", "Filter by lesson")}
                    className="w-full h-9 px-2.5 bg-canvas border border-grid-strong text-primary text-xs font-medium focus:outline-none focus:border-brand"
                  >
                    <option value="ALL">
                      {t(
                        `Tất cả ${PYTHON_CURRICULUM_LESSONS.length} chuyên đề (Bài 16 → 31)`,
                        `All ${PYTHON_CURRICULUM_LESSONS.length} modules (16 → 31)`
                      )}
                    </option>
                    {PYTHON_CURRICULUM_LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.code} — {lang === "vi" ? l.titleVi : l.titleEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 flex items-center">
                  <button
                    type="button"
                    disabled={!hasCatalogFilter}
                    onClick={() => {
                      setAllExSearch("");
                      setAllExLessonFilter("ALL");
                    }}
                    className="w-full h-9 border border-grid-strong bg-subtle text-xs font-mono font-semibold text-secondary hover:text-primary hover:bg-canvas disabled:opacity-40 transition-colors"
                  >
                    {t("Xóa lọc", "Clear")}
                  </button>
                </div>
              </div>
            </div>

            {filteredCatalogLessons.length === 0 ? (
              <div
                className="border border-grid-strong border-t-primary p-12 text-center text-sm text-muted"
                style={{
                  backgroundColor:
                    "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
                }}
              >
                {t(
                  "Không tìm thấy bài tập phù hợp với từ khóa.",
                  "No exercises match your search filter."
                )}
              </div>
            ) : (
              filteredCatalogLessons.map(({ lesson, exercises }) => {
                const passedCount = exercises.filter(
                  (a) => userSubmissions[a.id]?.status === "passed"
                ).length;
                const quizStats = getQuizStatsForLesson(lesson.id);
                const codePercent =
                  exercises.length > 0
                    ? Math.round((passedCount / exercises.length) * 100)
                    : 0;

                return (
                  <div
                    key={lesson.id}
                    className="border border-grid-strong border-t-primary"
                    style={{
                      backgroundColor:
                        "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
                    }}
                  >
                    {/* Group Header */}
                    <div className="p-4 bg-subtle border-b border-grid-strong flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2 py-0.5 bg-brand text-white font-mono text-[11px] font-bold shrink-0">
                          {lesson.code}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-primary truncate">
                          {lang === "vi" ? lesson.titleVi : lesson.titleEn}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <div className="flex items-center gap-2 px-2.5 py-1 bg-canvas border border-grid text-secondary">
                          <span className="tabular-nums">
                            Code{" "}
                            <strong className="text-success">
                              {passedCount}
                            </strong>
                            /{exercises.length}
                          </span>
                          <div className="w-12 h-1 bg-subtle overflow-hidden">
                            <div
                              className="h-full bg-success transition-all duration-300"
                              style={{ width: `${codePercent}%` }}
                            />
                          </div>
                          {quizStats.total > 0 && (
                            <>
                              <span className="text-grid-strong">|</span>
                              <span className="tabular-nums">
                                TN{" "}
                                <strong className="text-brand-text">
                                  {quizStats.answered}/{quizStats.total}
                                </strong>
                              </span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            selectLesson(lesson.id);
                            setActiveLessonTab("theory");
                            setActiveSectionTab("curriculum");
                          }}
                          className="btn btn-secondary btn-sm h-7 px-2.5 font-mono text-[11px]"
                        >
                          <BookOpen size={12} strokeWidth={1.65} />
                          <span>{t("Đọc lý thuyết", "Theory")}</span>
                        </button>
                      </div>
                    </div>

                    {/* Exercises Hairline Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 bg-grid gap-[1px]">
                      {exercises.map((asgn) => {
                        const sub = userSubmissions[asgn.id];
                        const isPassed = sub?.status === "passed";
                        const isAttempted = Boolean(sub);

                        return (
                          <article
                            key={asgn.id}
                            className="bg-surface p-4 sm:p-5 flex flex-col justify-between gap-3 hover:bg-subtle transition-colors"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 font-mono text-[11px] mb-2">
                                <span
                                  className={`px-2 py-0.5 border font-semibold ${
                                    asgn.difficulty === "Beginner"
                                      ? "border-success/40 text-success bg-success/10"
                                      : asgn.difficulty === "Intermediate"
                                      ? "border-warn/40 text-warn bg-warn/10"
                                      : "border-brand/40 text-brand-text bg-brand/10"
                                  }`}
                                >
                                  {getDifficultyLabel(asgn.difficulty)}
                                </span>

                                <span
                                  className={`px-2 py-0.5 border font-semibold ${
                                    isPassed
                                      ? "border-success/60 bg-success/10 text-success"
                                      : isAttempted
                                      ? "border-warn/60 bg-warn/10 text-warn"
                                      : "border-grid bg-subtle text-muted"
                                  }`}
                                >
                                  {isPassed
                                    ? t("Đã đạt", "Passed")
                                    : isAttempted
                                    ? t("Đang làm", "In progress")
                                    : t("Chưa làm", "Todo")}
                                </span>
                              </div>

                              <h4 className="text-sm font-bold text-primary mb-1.5 leading-snug">
                                {asgn.title}
                              </h4>

                              <p className="text-xs text-secondary line-clamp-2 leading-relaxed">
                                {asgn.description
                                  .replace(/###|\*\*|`/g, "")
                                  .trim()}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-grid flex items-center justify-between font-mono text-[11px]">
                              <span className="text-muted tabular-nums">
                                {asgn.testCases.length} test cases
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/workspace/${asgn.id}`)
                                }
                                className={
                                  isPassed
                                    ? "btn btn-secondary btn-sm h-7 px-2.5 text-[11px]"
                                    : "btn btn-primary btn-sm h-7 px-2.5 text-[11px]"
                                }
                              >
                                <Play size={11} strokeWidth={1.75} />
                                <span>
                                  {isPassed
                                    ? t("Xem code", "Review")
                                    : t("Mở IDE", "Solve")}
                                </span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* ============================================================
            VIEW MODE 3: 5 BCCK PYTHON MINI-PROJECT SAMPLES (0 FIREBASE COST)
            ============================================================ */}
        {activeSectionTab === "bcck_samples" && (
          <section className="space-y-5">
            {/* Compact Top Mode Switcher */}
            <div
              className="relative border border-grid-strong border-t-primary p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
              }}
            >
              <CornerCrosshairs />
              <div className="grid grid-cols-3 border border-grid-strong bg-subtle font-mono text-[11px] w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => switchSectionTab("curriculum")}
                  className="py-2 px-3 font-semibold uppercase tracking-[0.04em] text-secondary hover:text-primary hover:bg-surface transition-colors text-center truncate"
                >
                  01 {t("Bài học", "Lessons")}
                </button>
                <button
                  type="button"
                  onClick={() => switchSectionTab("all_exercises")}
                  className="py-2 px-3 font-semibold uppercase tracking-[0.04em] border-l border-grid-strong text-secondary hover:text-primary hover:bg-surface transition-colors text-center truncate"
                >
                  02 {assignments.length} {t("Bài tập", "Tasks")}
                </button>
                <button
                  type="button"
                  onClick={() => switchSectionTab("bcck_samples")}
                  className="py-2 px-3 font-semibold uppercase tracking-[0.04em] border-l border-grid-strong bg-primary text-ink-inverse text-center truncate"
                >
                  03 {t("Mẫu BCCK", "Samples")}
                </button>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-secondary">
                <FolderCode size={14} className="text-brand-text shrink-0" />
                <span>
                  {t(
                    `${BCCK_MINI_PROJECTS.length} ứng dụng Python mini · print(), biến, if, for`,
                    `${BCCK_MINI_PROJECTS.length} mini Python projects · print(), vars, if, for`
                  )}
                </span>
              </div>
            </div>

            {/* 2-Column Sample Explorer */}
            <div className="border border-grid-strong border-t-primary bg-transparent flex flex-col lg:flex-row">
              {/* Left Index of 5 Mini-Projects */}
              <aside
                className="lg:w-[300px] shrink-0 border-b lg:border-b-0 lg:border-r border-grid-strong divide-y divide-grid backdrop-blur-[2px]"
                style={{
                  backgroundColor:
                    "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
                }}
              >
                <div className="px-4 py-2.5 bg-subtle font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary">
                  {t("Danh sách 5 bài mẫu BCCK", "5 BCCK Mini Projects")}
                </div>
                {BCCK_MINI_PROJECTS.map((proj) => {
                  const isSel = proj.id === activeSample.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        setSelectedSampleId(proj.id);
                        setCopiedBcckSample(false);
                      }}
                      className={`w-full text-left p-4 transition-colors border-l-2 space-y-1 ${
                        isSel
                          ? "bg-subtle border-l-brand"
                          : "bg-surface hover:bg-subtle border-l-transparent"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span
                          className={`font-bold tabular-nums ${
                            isSel ? "text-brand-text" : "text-muted"
                          }`}
                        >
                          {proj.index}
                        </span>
                        <span className="text-[10px] text-muted truncate">
                          {proj.filename}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-primary leading-snug">
                        {lang === "vi" ? proj.titleVi : proj.titleEn}
                      </div>
                      <p className="text-xs text-secondary line-clamp-2 leading-relaxed">
                        {lang === "vi" ? proj.summaryVi : proj.summaryEn}
                      </p>
                    </button>
                  );
                })}
              </aside>

              {/* Right Active Sample Detail Sheet */}
              <div className="flex-1 min-w-0 flex flex-col">
                {/* Masthead */}
                <header
                  className="relative p-5 sm:p-7 border-b border-grid-strong space-y-4"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--surface-base) 56%, transparent)",
                  }}
                >
                  <CornerCrosshairs />
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="px-2 py-0.5 bg-brand text-white font-bold uppercase tracking-[0.06em]">
                      {t("Bài mẫu BCCK", "BCCK Sample")} · {activeSample.index} /{" "}
                      {String(BCCK_MINI_PROJECTS.length).padStart(2, "0")}
                    </span>
                    <span className="px-2 py-0.5 border border-grid-strong bg-surface text-primary font-semibold">
                      {activeSample.filename}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-primary">
                      {lang === "vi" ? activeSample.titleVi : activeSample.titleEn}
                    </h2>
                    <p className="text-sm text-secondary mt-1.5 leading-relaxed max-w-2xl">
                      {lang === "vi"
                        ? activeSample.summaryVi
                        : activeSample.summaryEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    {activeSample.concepts.map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 border border-grid bg-surface text-secondary"
                      >
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/workspace?sample=${activeSample.id}`)
                      }
                      className="btn btn-primary btn-sm h-9 px-4"
                    >
                      <Play size={13} fill="currentColor" />
                      <span>
                        {t("Chạy thử trong IDE", "Open & Run in IDE")}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyBcckSample}
                      className="btn btn-secondary btn-sm h-9 px-3.5 font-mono text-xs"
                    >
                      {copiedBcckSample ? (
                        <>
                          <Check size={13} strokeWidth={2} />
                          <span>{t("Đã sao chép", "Copied")}</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>{t("Sao chép code", "Copy code")}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadBcckSample}
                      className="btn btn-secondary btn-sm h-9 px-3.5 font-mono text-xs"
                    >
                      <Download size={13} />
                      <span>{t("Tải .py", "Download .py")}</span>
                    </button>
                  </div>
                </header>

                {/* Code + Input + Presentation Tips */}
                <div
                  className="p-5 sm:p-7 space-y-6"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
                  }}
                >
                  {/* Presentation Tips Grid */}
                  <div>
                    <div className="eyebrow mb-3">
                      <span className="eyebrow-dot" />
                      <span>
                        {t(
                          "4 ý chính để học sinh thuyết trình BCCK",
                          "4 key points for project presentation"
                        )}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 bg-grid gap-[1px] border border-grid">
                      {(lang === "vi"
                        ? activeSample.presentationTipsVi
                        : activeSample.presentationTipsEn
                      ).map((tip, i) => (
                        <div key={tip.title} className="bg-subtle p-3.5 flex gap-2.5">
                          <span className="font-mono text-xs font-bold text-brand-text shrink-0">
                            0{i + 1}.
                          </span>
                          <div className="text-xs leading-relaxed">
                            <div className="font-bold text-primary mb-0.5">
                              {tip.title}
                            </div>
                            <p className="text-secondary">{tip.detail}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Full Python Source Code */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Terminal size={13} />
                        <span>{activeSample.filename} · Python 3</span>
                      </span>
                      <span className="tabular-nums text-muted">
                        {activeSample.code.trim().split("\n").length}{" "}
                        {t("dòng", "lines")}
                      </span>
                    </div>
                    <div className="border border-grid-strong bg-canvas overflow-x-auto">
                      <pre className="p-4 sm:p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-primary whitespace-pre">
                        {activeSample.code}
                      </pre>
                    </div>
                  </div>

                  {/* Sample Input Preview */}
                  <div>
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary mb-2">
                      {t(
                        "Dữ liệu nhập mẫu (đã nạp sẵn khi bấm Chạy thử trong IDE)",
                        "Sample stdin input (auto-loaded in IDE)"
                      )}
                    </div>
                    <pre className="p-3.5 border border-grid bg-subtle font-mono text-xs text-primary whitespace-pre-wrap">
                      {activeSample.sampleInput}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer
        className="relative z-10 h-9 backdrop-blur-[2px] border-t border-grid-strong px-4 flex items-center justify-end font-mono text-[11px] text-secondary shrink-0"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--surface-elevated) 90%, transparent)",
        }}
      >
        <span className="text-brand-text font-semibold">
          cocode.site · dctrng
        </span>
      </footer>

      <PythonCheatSheetModal
        isOpen={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
      />
    </div>
  );
};
