import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Editor, { OnMount } from "@monaco-editor/react";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { usePyodide } from "../hooks/usePyodide";
import {
  getAssignments,
  getUserSubmissions,
  saveSubmission,
} from "../services/firestoreService";
import {
  localizeAssignment,
  localizeDifficulty,
} from "../services/seedData";
import { PYTHON_CURRICULUM_LESSONS } from "../services/curriculumData";
import { registerPythonIntellisense } from "../services/pythonIntellisense";
import {
  Assignment,
  DifficultyLevel,
  Submission,
  SubmissionStatus,
  TraceStep,
} from "../types/ide";
import { TopNavigationBar } from "../components/layout/TopNavigationBar";
import { MarkdownRenderer } from "../components/ui/MarkdownRenderer";
import { SectionBadge } from "../components/ui/BentoPrimitives";
import { PythonCheatSheetModal } from "../components/ui/PythonCheatSheetModal";
import { Modal, useToast } from "../components/ui/Primitives";
import {
  CornerCrosshairs,
  CuttingMatBackdrop,
} from "../components/ui/AtelierPrimitives";
import {
  parseAndTranslatePythonError,
  TranslatedError,
} from "../services/pythonErrorTranslator";
import { diagnose } from "../services/answerDiagnostic";
import {
  computeOutputDiff,
  visualizeWhitespace,
} from "../services/outputDiff";
import { getProgressiveHints } from "../services/assignmentHints";
import { BCCK_MINI_PROJECTS } from "../services/bcckSamplesData";
import {
  detectInputPromptIssue,
  lintPythonLive,
  LiveLintDiagnostic,
  normalizePythonFormatting,
  stripInputPrompts,
} from "../services/pythonCodeHelpers";
import {
  AlertTriangle,
  AlignLeft,
  ArrowRight,
  BookOpen,
  Code2,
  Download,
  Eraser,
  FileCode2,
  Lightbulb,
  ListChecks,
  Loader2,
  Maximize2,
  Minimize2,
  NotebookPen,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  ScanSearch,
  Search,
  Send,
  Sparkles,
  Square,
  TerminalSquare,
  Upload,
} from "lucide-react";

const GLYPHS = ["◇", "◆", "●", "◐", "▣", "◊"];
const SCRATCHPAD_LS_KEY = "cococode_python_scratchpad_v1";
const DEFAULT_SCRATCHPAD_CODE =
  "# Nháp Python tự do (chỉ lưu trên máy, không ảnh hưởng bài nộp)\n# Ví dụ: thử phép chia lấy nguyên, cắt chuỗi, list...\nprint(7 // 2, 7 % 2)\n";

function computeCodeHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString(36);
}

export const StudentWorkspacePage: React.FC = () => {
  const { assignmentId } = useParams<{ assignmentId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { surface } = useTheme();
  const monacoThemeName =
    surface === "dark-matte"
      ? "atelier-dark-matte"
      : surface === "klein-chalk"
      ? "atelier-klein-chalk"
      : "atelier-warm-cream";
  const { lang, t } = useLanguage();
  const { pushToast } = useToast();

  const {
    engineState,
    statusMessage,
    consoleLogs,
    inputPrompt,
    testResults,
    lastStdoutText,
    setTestResults,
    runCode,
    submitInput,
    stopExecution,
    runTests,
    traceCode,
    clearConsole,
  } = usePyodide();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);
  const [userSubmissionsMap, setUserSubmissionsMap] = useState<
    Record<string, Submission>
  >({});

  const [difficultyFilter, setDifficultyFilter] = useState<
    "ALL" | DifficultyLevel
  >("ALL");
  const [lessonFilter, setLessonFilter] = useState<string>("ALL");
  const [code, setCode] = useState<string>("");
  const [submissionStatus, setSubmissionStatus] =
    useState<SubmissionStatus>("in_progress");
  const [syncBadge, setSyncBadge] = useState<string>("");
  const [activeBottomTab, setActiveBottomTab] = useState<
    "CONSOLE" | "TEST_CASES" | "TRACER"
  >("CONSOLE");
  const [stdinValue, setStdinValue] = useState<string>("");
  const [isGrading, setIsGrading] = useState<boolean>(false);
  const [exercisePickerOpen, setExercisePickerOpen] = useState<boolean>(false);
  const [exerciseSearch, setExerciseSearch] = useState<string>("");
  const [isRefreshingAssignments, setIsRefreshingAssignments] =
    useState<boolean>(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState<boolean>(false);
  const [isLeftPaneOpen, setIsLeftPaneOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("chroma_py_workspace_left_pane");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const toggleLeftPane = () => {
    setIsLeftPaneOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("chroma_py_workspace_left_pane", String(next));
      } catch {}
      return next;
    });
  };

  const [editorFontSize, setEditorFontSize] = useState<number>(() => {
    const saved = localStorage.getItem("chroma_py_editor_font_size");
    const parsed = saved ? parseInt(saved, 10) : 14;
    return Number.isFinite(parsed) && parsed >= 10 && parsed <= 32 ? parsed : 14;
  });

  // Feature 4: Friendly Error Translator state
  const [translatedError, setTranslatedError] = useState<TranslatedError | null>(
    null
  );
  const errorDecorationsRef = useRef<string[]>([]);

  // Progressive Hints state (resets per assignment)
  const [revealedHintsCount, setRevealedHintsCount] = useState<number>(0);

  // Focus Mode (Fullscreen Code Editor) & Compact Responsive Tabs (< 1024px)
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 1024 : false
  );
  const [mobileActivePane, setMobileActivePane] = useState<
    "PROBLEM" | "CODE" | "OUTPUT"
  >("PROBLEM");

  useEffect(() => {
    const onResize = () => {
      setIsCompactViewport(window.innerWidth < 1024);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!isFocusMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFocusMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFocusMode]);

  // Feature 3: Step-by-Step Variable Tracer state
  const [isTracing, setIsTracing] = useState<boolean>(false);
  const [traceSteps, setTraceSteps] = useState<TraceStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [traceSpeedMs, setTraceSpeedMs] = useState<number>(1000);
  const [isTraceLoading, setIsTraceLoading] = useState<boolean>(false);
  const [traceInputModalOpen, setTraceInputModalOpen] = useState<boolean>(false);
  const [traceInputValue, setTraceInputValue] = useState<string>("");
  const traceDecorationsRef = useRef<string[]>([]);
  const autoPlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Anti-Cheat: Chống copy đề bài và chống dán code vào Editor
  const [antiPasteEnabled, setAntiPasteEnabled] = useState<boolean>(true);
  const antiPasteRef = useRef<boolean>(true);

  // Feature 5: Scratchpad (nháp Python song song, lưu localStorage)
  const [activeEditorTab, setActiveEditorTab] = useState<"EXERCISE" | "SCRATCHPAD">(
    "EXERCISE"
  );
  const [scratchpadCode, setScratchpadCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(SCRATCHPAD_LS_KEY);
      return saved !== null ? saved : DEFAULT_SCRATCHPAD_CODE;
    } catch {
      return DEFAULT_SCRATCHPAD_CODE;
    }
  });

  // Feature 2: Custom multi-line preset input inside Console
  const [customInputOpen, setCustomInputOpen] = useState<boolean>(false);
  const [customInputText, setCustomInputText] = useState<string>("");

  // Feature 4: Live static linter diagnostics
  const [liveLintIssues, setLiveLintIssues] = useState<LiveLintDiagnostic[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(SCRATCHPAD_LS_KEY, scratchpadCode);
    } catch {}
  }, [scratchpadCode]);

  const activeEditorCode =
    activeEditorTab === "SCRATCHPAD" ? scratchpadCode : code;

  // Feature 1: Detect input("prompt") calls that pollute stdout during auto-grading
  const inputPromptIssue = useMemo(() => {
    if (
      activeEditorTab !== "EXERCISE" ||
      (selectedAssignment?.testCases.length || 0) === 0
    ) {
      return null;
    }
    return detectInputPromptIssue(code);
  }, [activeEditorTab, code, selectedAssignment?.testCases.length]);

  useEffect(() => {
    antiPasteRef.current = antiPasteEnabled;
  }, [antiPasteEnabled]);

  const handleZoomIn = () => {
    setEditorFontSize((prev) => {
      const next = Math.min(prev + 2, 32);
      localStorage.setItem("chroma_py_editor_font_size", next.toString());
      return next;
    });
  };

  const handleZoomOut = () => {
    setEditorFontSize((prev) => {
      const next = Math.max(prev - 2, 10);
      localStorage.setItem("chroma_py_editor_font_size", next.toString());
      return next;
    });
  };

  const handleResetZoom = () => {
    setEditorFontSize(14);
    localStorage.setItem("chroma_py_editor_font_size", "14");
  };

  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const editorCleanupRef = useRef<(() => void) | null>(null);
  const handleRunCodeRef = useRef<() => void>(() => {});
  const handleManualSaveRef = useRef<() => void>(() => {});
  const handleSubmitAndGradeRef = useRef<() => void>(() => {});
  const activeEditorTabRef = useRef<"EXERCISE" | "SCRATCHPAD">(activeEditorTab);
  activeEditorTabRef.current = activeEditorTab;
  const scratchpadCodeRef = useRef<string>(scratchpadCode);
  scratchpadCodeRef.current = scratchpadCode;
  const sandboxFileInputRef = useRef<HTMLInputElement | null>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const consoleEndRef = useRef<HTMLDivElement | null>(null);
  const stdinInputRef = useRef<HTMLInputElement | null>(null);
  const isInitialLoadRef = useRef<boolean>(true);
  const lastSyncedHashRef = useRef<string>("");
  const codeRef = useRef<string>(code);
  codeRef.current = code;
  const lastStdoutRef = useRef<string>(lastStdoutText);
  lastStdoutRef.current = lastStdoutText;
  const tRef = useRef(t);
  tRef.current = t;
  const selectedAssignmentIdRef = useRef<string | undefined>(selectedAssignment?.id);
  selectedAssignmentIdRef.current = selectedAssignment?.id;
  const userSubmissionsMapRef = useRef<Record<string, Submission>>(userSubmissionsMap);
  userSubmissionsMapRef.current = userSubmissionsMap;
  const lastPasteToastRef = useRef<number>(0);

  // Feature 4: Debounced live static Python linter -> Monaco markers
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const issues = lintPythonLive(activeEditorCode);
      setLiveLintIssues(issues);

      const monaco = monacoRef.current;
      const model = editorRef.current?.getModel?.();
      if (!monaco || !model) return;

      const markers = issues.map((issue) => ({
        startLineNumber: issue.line,
        startColumn: issue.col,
        endLineNumber: issue.line,
        endColumn: Math.max(issue.col + 1, issue.endCol),
        severity:
          issue.severity === "error"
            ? monaco.MarkerSeverity.Error
            : monaco.MarkerSeverity.Warning,
        message: lang === "vi" ? issue.messageVi : issue.messageEn,
        source: "CocoCode Lint",
      }));
      monaco.editor.setModelMarkers(model, "cococode-live-lint", markers);
    }, 380);

    return () => window.clearTimeout(timer);
  }, [activeEditorCode, lang]);

  // Feature 3: Global IDE keyboard shortcuts (Ctrl/Cmd+S, Ctrl/Cmd+Shift+Enter)
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "s" && !e.shiftKey) {
        e.preventDefault();
        handleManualSaveRef.current();
      } else if (key === "enter" && e.shiftKey) {
        e.preventDefault();
        if (activeEditorTabRef.current === "EXERCISE") {
          handleSubmitAndGradeRef.current();
        } else {
          handleRunCodeRef.current();
        }
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  // Cleanup Monaco editor listeners on unmount
  useEffect(() => {
    return () => {
      editorCleanupRef.current?.();
      editorCleanupRef.current = null;
    };
  }, []);

  // Re-register Python IntelliSense whenever language changes
  useEffect(() => {
    if (monacoRef.current) {
      registerPythonIntellisense(monacoRef.current, lang);
    }
  }, [lang]);

  // Synchronize Monaco Editor theme with active Atelier surface
  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(monacoThemeName);
    }
  }, [monacoThemeName]);

  // Load assignments and student submissions ONCE per user (not on every assignment switch!)
  useEffect(() => {
    let mounted = true;
    async function loadWorkspaceData() {
      const [asgnList, subsList] = await Promise.all([
        getAssignments(),
        user ? getUserSubmissions(user.uid, false) : Promise.resolve([]),
      ]);
      if (!mounted) return;

      setAssignments(asgnList);
      const map: Record<string, Submission> = {};
      subsList.forEach((s) => {
        map[s.assignmentId] = s;
      });
      userSubmissionsMapRef.current = map;
      setUserSubmissionsMap(map);

      if (asgnList.length > 0) {
        const target =
          asgnList.find((a) => a.id === assignmentId) || asgnList[0];
        setSelectedAssignment(target);
      }
    }
    loadWorkspaceData();
    return () => {
      mounted = false;
    };
  }, [user]);

  // Load BCCK mini-project into Scratchpad when opened via /workspace?sample=<id>
  useEffect(() => {
    const sampleId = searchParams.get("sample");
    if (!sampleId) return;
    const sample = BCCK_MINI_PROJECTS.find((s) => s.id === sampleId);
    if (!sample) return;

    setScratchpadCode(sample.code);
    try {
      localStorage.setItem(SCRATCHPAD_LS_KEY, sample.code);
    } catch {}
    setActiveEditorTab("SCRATCHPAD");
    setCustomInputText("");
    setCustomInputOpen(false);
    setActiveBottomTab("CONSOLE");
    pushToast(
      t(
        `Đã nạp bài mẫu "${sample.titleVi}" vào tab nhap.py. Bấm "Chạy thử" rồi tự nhập dữ liệu ở Console!`,
        `Loaded "${sample.titleEn}" into scratch.py. Click Run and enter input in the Console!`
      ),
      "success"
    );
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  // Sync selectedAssignment when URL assignmentId changes (zero Firestore reads)
  useEffect(() => {
    if (assignments.length === 0 || !assignmentId) return;
    if (selectedAssignment?.id === assignmentId) return;
    const found = assignments.find((a) => a.id === assignmentId);
    if (found) {
      setSelectedAssignment(found);
    }
  }, [assignmentId, assignments, selectedAssignment?.id]);

  // Load saved submission (from memory map), starter code, or newest local draft when assignment changes
  useEffect(() => {
    if (!selectedAssignment) return;
    isInitialLoadRef.current = true;
    setTestResults(null);
    setRevealedHintsCount(0);
    setTranslatedError(null);
    let initTimer: ReturnType<typeof setTimeout> | null = null;

    const tr = tRef.current;
    const draftKey = user
      ? `chroma_draft_${user.uid}_${selectedAssignment.id}`
      : `chroma_draft_anon_${selectedAssignment.id}`;
    let localDraft: { code: string; updatedAt: number } | null = null;
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) localDraft = JSON.parse(raw);
    } catch {}

    const existingSub = user
      ? userSubmissionsMapRef.current[selectedAssignment.id]
      : undefined;

    if (existingSub) {
      const cloudTime = existingSub.updatedAt
        ? new Date(existingSub.updatedAt).getTime()
        : 0;
      if (
        localDraft &&
        localDraft.updatedAt > cloudTime + 1000 &&
        localDraft.code !== existingSub.code
      ) {
        setCode(localDraft.code);
        setSubmissionStatus(existingSub.status);
        lastSyncedHashRef.current = computeCodeHash(existingSub.code);
        setSyncBadge(
          tr("● Đã khôi phục bản nháp cục bộ", "● Local draft restored")
        );
      } else {
        setCode(existingSub.code);
        setSubmissionStatus(existingSub.status);
        lastSyncedHashRef.current = computeCodeHash(existingSub.code);
        const timeStr = existingSub.updatedAt
          ? new Date(existingSub.updatedAt).toTimeString().split(" ")[0]
          : "";
        setSyncBadge(
          timeStr
            ? tr(`✓ ĐÃ LƯU LÚC ${timeStr}`, `✓ SYNCED ${timeStr}`)
            : tr("✓ ĐÃ ĐỒNG BỘ", "✓ SYNCED")
        );
      }
    } else if (localDraft && localDraft.code) {
      setCode(localDraft.code);
      setSubmissionStatus("in_progress");
      lastSyncedHashRef.current = computeCodeHash(
        selectedAssignment.starterCode
      );
      setSyncBadge(
        tr("● Đã khôi phục bản nháp cục bộ", "● Local draft restored")
      );
    } else {
      setCode(selectedAssignment.starterCode);
      setSubmissionStatus("in_progress");
      lastSyncedHashRef.current = computeCodeHash(
        selectedAssignment.starterCode
      );
      setSyncBadge(tr("● Đang dùng code mẫu", "● Starter template"));
    }

    initTimer = setTimeout(() => {
      isInitialLoadRef.current = false;
    }, 150);

    return () => {
      if (initTimer) clearTimeout(initTimer);
    };
  }, [selectedAssignment?.id, user?.uid, setTestResults]);

  // Persist code helper (synchronizes to Firestore & updates lastSyncedHash)
  const persistCodeToCloud = useCallback(
    async (
      codeToSave: string,
      overrideStatus?: SubmissionStatus,
      passedCount?: number,
      totalCount?: number,
      targetAssignment?: Assignment
    ) => {
      const asgn = targetAssignment || selectedAssignment;
      if (!user || !asgn) return;
      const tr = tRef.current;
      const targetHash = computeCodeHash(codeToSave);
      setSyncBadge(tr("◐ Đang lưu bài...", "◐ Saving..."));
      const nextStatus = overrideStatus || submissionStatus;
      const saved = await saveSubmission({
        id: `${user.uid}_${asgn.id}`,
        userId: user.uid,
        userDisplayName: user.displayName,
        userClassName: user.className || "Lớp khác",
        userEmail: user.email,
        assignmentId: asgn.id,
        code: codeToSave,
        status: nextStatus,
        lastExecutedOutput: lastStdoutRef.current,
        passedCount,
        totalCount,
        updatedAt: new Date().toISOString(),
      });

      const isStillSameAsgn = selectedAssignmentIdRef.current === asgn.id;
      if (isStillSameAsgn) {
        if (!saved._cloudSyncFailed) {
          lastSyncedHashRef.current = targetHash;
        }
        setSubmissionStatus(nextStatus);
      }

      setUserSubmissionsMap((prev) => {
        const next = { ...prev, [asgn.id]: saved };
        userSubmissionsMapRef.current = next;
        return next;
      });

      if (isStillSameAsgn) {
        if (saved._cloudSyncFailed) {
          setSyncBadge(
            tr(
              "⚠ Lưu cục bộ (chưa đồng bộ Cloud)",
              "⚠ Saved locally (Cloud sync failed)"
            )
          );
        } else {
          const stamp = new Date().toTimeString().split(" ")[0];
          setSyncBadge(tr(`✓ ĐÃ ĐỒNG BỘ ${stamp}`, `✓ SYNCED ${stamp}`));
        }
      }
    },
    [user, selectedAssignment, submissionStatus]
  );

  // Auto-Save: Instant LocalStorage Draft only (0 Firestore writes!).
  // Cloud sync happens on Submit, manual Save, or page leave (beforeunload).
  useEffect(() => {
    if (isInitialLoadRef.current || !selectedAssignment || !user) return;

    const draftKey = `chroma_draft_${user.uid}_${selectedAssignment.id}`;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({ code, updatedAt: Date.now() })
      );
    } catch {}

    const currentHash = computeCodeHash(code);
    if (currentHash === lastSyncedHashRef.current) {
      return;
    }

    const tr = tRef.current;
    setSyncBadge(
      tr(
        "● Đã lưu nháp trên máy (bấm Lưu hoặc Nộp để gửi lên Cloud)",
        "● Draft saved locally (click Save or Submit to sync)"
      )
    );
  }, [code, selectedAssignment, user]);

  // Scroll console to bottom on new output
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [consoleLogs, inputPrompt]);

  // Focus stdin input when Python requests input()
  useEffect(() => {
    if (inputPrompt !== null) {
      setActiveBottomTab("CONSOLE");
      setIsFocusMode(false);
      if (isCompactViewport) setMobileActivePane("OUTPUT");
      setTimeout(() => {
        stdinInputRef.current?.focus();
      }, 50);
    }
  }, [inputPrompt, isCompactViewport]);

  // Clear Monaco error squiggles & line highlight
  const clearEditorErrorMarkers = useCallback(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (model) {
      monaco.editor.setModelMarkers(model, "python-runtime", []);
    }
    if (errorDecorationsRef.current.length > 0) {
      errorDecorationsRef.current = editor.deltaDecorations(
        errorDecorationsRef.current,
        []
      );
    }
  }, []);

  // Jump to specific code line in Monaco Editor
  const handleJumpToLine = (lineNum: number) => {
    if (isCompactViewport) {
      setMobileActivePane("CODE");
    }
    if (editorRef.current) {
      editorRef.current.focus();
      editorRef.current.revealLineInCenter(lineNum);
      editorRef.current.setPosition({ lineNumber: lineNum, column: 1 });
    }
  };

  // Automatically parse and translate errors when new real stderr traceback is produced
  useEffect(() => {
    const realStderrEntries = consoleLogs.filter(
      (l) =>
        l.type === "stderr" &&
        !l.text.includes("SIGKILL") &&
        !l.text.includes("Process exited")
    );
    if (realStderrEntries.length > 0) {
      const lastStderr = realStderrEntries[realStderrEntries.length - 1].text;
      const translated = parseAndTranslatePythonError(lastStderr, codeRef.current);
      setTranslatedError(translated);
    } else {
      setTranslatedError(null);
    }
  }, [consoleLogs]);

  // Sync Monaco Editor error marker (red underline + hover tooltip) & line highlight with translatedError
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;

    if (!translatedError || !translatedError.lineNumber) {
      clearEditorErrorMarkers();
      return;
    }

    const totalLines = model.getLineCount();
    const safeLine = Math.min(Math.max(1, translatedError.lineNumber), totalLines);
    const maxCol = Math.max(2, model.getLineMaxColumn(safeLine));

    monaco.editor.setModelMarkers(model, "python-runtime", [
      {
        startLineNumber: safeLine,
        startColumn: 1,
        endLineNumber: safeLine,
        endColumn: maxCol,
        severity: monaco.MarkerSeverity.Error,
        message: `${translatedError.titleVi}\n💡 ${translatedError.suggestionVi}`,
        source: "Python",
      },
    ]);

    errorDecorationsRef.current = editor.deltaDecorations(
      errorDecorationsRef.current,
      [
        {
          range: new monaco.Range(safeLine, 1, safeLine, 1),
          options: {
            isWholeLine: true,
            className: "monaco-error-line-highlight",
            glyphMarginClassName: "monaco-error-glyph-margin",
            hoverMessage: {
              value: `**${translatedError.titleVi}**\n\n${translatedError.suggestionVi}`,
            },
          },
        },
      ]
    );

    editor.revealLineInCenter(safeLine);
  }, [translatedError, clearEditorErrorMarkers]);

  // Monaco line decoration for active step in Tracer
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;

    if (
      !isTracing ||
      traceSteps.length === 0 ||
      currentStepIdx < 0 ||
      currentStepIdx >= traceSteps.length
    ) {
      traceDecorationsRef.current = editorRef.current.deltaDecorations(
        traceDecorationsRef.current,
        []
      );
      return;
    }

    const currentStep = traceSteps[currentStepIdx];
    if (!currentStep || !currentStep.line) return;

    traceDecorationsRef.current = editorRef.current.deltaDecorations(
      traceDecorationsRef.current,
      [
        {
          range: new monacoRef.current.Range(
            currentStep.line,
            1,
            currentStep.line,
            1
          ),
          options: {
            isWholeLine: true,
            className: "bg-amber-500/20 border-l-4 border-amber-500",
            glyphMarginClassName: "bg-amber-500 text-black font-bold",
          },
        },
      ]
    );

    editorRef.current.revealLineInCenter(currentStep.line);
  }, [isTracing, traceSteps, currentStepIdx]);

  // Tracer Auto-play loop
  useEffect(() => {
    if (!isAutoPlaying) {
      if (autoPlayTimerRef.current) {
        clearTimeout(autoPlayTimerRef.current);
        autoPlayTimerRef.current = null;
      }
      return;
    }

    autoPlayTimerRef.current = setTimeout(() => {
      setCurrentStepIdx((prev) => {
        if (prev + 1 < traceSteps.length) {
          return prev + 1;
        } else {
          setIsAutoPlaying(false);
          return prev;
        }
      });
    }, traceSpeedMs);

    return () => {
      if (autoPlayTimerRef.current) {
        clearTimeout(autoPlayTimerRef.current);
      }
    };
  }, [isAutoPlaying, currentStepIdx, traceSteps.length, traceSpeedMs]);

  const handleInitiateTrace = () => {
    if (code.includes("input(")) {
      const firstPublic = selectedAssignment?.testCases.find((tc) => !tc.isHidden);
      const defaultInput = firstPublic?.input || "";
      setTraceInputValue(defaultInput);
      setTraceInputModalOpen(true);
    } else {
      executeTrace([]);
    }
  };

  const executeTrace = async (inputLines: string[]) => {
    setIsTraceLoading(true);
    setTraceInputModalOpen(false);
    setIsAutoPlaying(false);
    setIsFocusMode(false);

    const res = await traceCode(code, inputLines);
    setIsTraceLoading(false);

    if (res.error) {
      setActiveBottomTab("CONSOLE");
      if (isCompactViewport) setMobileActivePane("OUTPUT");
      const trans = parseAndTranslatePythonError(res.error, code);
      setTranslatedError(trans);
      pushToast(trans?.descriptionVi || res.error, "danger");
      return;
    }

    if (res.steps.length === 0) {
      pushToast(
        t(
          "Chương trình không có câu lệnh hợp lệ để chạy từng bước.",
          "No executable statements found."
        ),
        "info"
      );
      return;
    }

    setTraceSteps(res.steps);
    setCurrentStepIdx(0);
    setIsTracing(true);
    setActiveBottomTab("TRACER");
    if (isCompactViewport) setMobileActivePane("OUTPUT");
    pushToast(
      t(
        `Đã ghi nhận ${res.steps.length} bước thực thi. Hãy quan sát bảng biến đổi giá trị bên dưới!`,
        `Recorded ${res.steps.length} steps. Inspect variable mutations below!`
      ),
      "success"
    );
  };

  const handleStopTracing = () => {
    setIsTracing(false);
    setIsAutoPlaying(false);
    setTraceSteps([]);
    setCurrentStepIdx(0);
    if (traceDecorationsRef.current.length > 0 && editorRef.current) {
      traceDecorationsRef.current = editorRef.current.deltaDecorations(
        traceDecorationsRef.current,
        []
      );
    }
  };

  const handlePrevStep = () => {
    setIsAutoPlaying(false);
    setCurrentStepIdx((prev) => Math.max(0, prev - 1));
  };

  const handleNextStep = () => {
    setIsAutoPlaying(false);
    setCurrentStepIdx((prev) => Math.min(traceSteps.length - 1, prev + 1));
  };

  const handleFirstStep = () => {
    setIsAutoPlaying(false);
    setCurrentStepIdx(0);
  };

  const handleLastStep = () => {
    setIsAutoPlaying(false);
    setCurrentStepIdx(traceSteps.length - 1);
  };

  const handleSelectAssignment = (asgn: Assignment) => {
    setSelectedAssignment(asgn);
    navigate(`/workspace/${asgn.id}`, { replace: true });
    setExercisePickerOpen(false);
    setRevealedHintsCount(0);
    setTranslatedError(null);
    clearEditorErrorMarkers();
    if (isCompactViewport) {
      setMobileActivePane("PROBLEM");
    }
  };

  const handleRunWithInput = (
    inputOverride?: string,
    forceExerciseTab: boolean = false
  ) => {
    handleStopTracing();
    setTranslatedError(null);
    clearEditorErrorMarkers();
    setIsFocusMode(false);
    setActiveBottomTab("CONSOLE");
    if (isCompactViewport) {
      setMobileActivePane("OUTPUT");
    }

    const useExercise = forceExerciseTab || activeEditorTabRef.current === "EXERCISE";
    if (forceExerciseTab && activeEditorTabRef.current !== "EXERCISE") {
      setActiveEditorTab("EXERCISE");
    }
    const targetCode = useExercise
      ? activeEditorTabRef.current === "EXERCISE" && editorRef.current
        ? editorRef.current.getValue()
        : codeRef.current
      : activeEditorTabRef.current === "SCRATCHPAD" && editorRef.current
      ? editorRef.current.getValue()
      : scratchpadCodeRef.current;

    const effectiveInput =
      inputOverride !== undefined
        ? inputOverride
        : customInputOpen && customInputText.length > 0
        ? customInputText
        : undefined;

    runCode(targetCode, effectiveInput);
  };

  const handleRunCode = () => {
    handleRunWithInput();
  };
  handleRunCodeRef.current = handleRunCode;

  // Feature 1: Strip prompt text from input("...") in 1 click
  const handleFixInputPrompts = () => {
    const cleaned = stripInputPrompts(code);
    if (cleaned === code) return;
    setCode(cleaned);
    pushToast(
      t(
        "✓ Đã xóa chữ trong input(...) thành input() chuẩn chấm tự động.",
        "✓ Replaced input(\"...\") with clean input()."
      ),
      "success"
    );
  };

  // Feature 4: Normalize indentation, trailing spaces & curly quotes
  const handleFormatCode = () => {
    const current = activeEditorTab === "SCRATCHPAD" ? scratchpadCode : code;
    const { code: formatted, changes } = normalizePythonFormatting(current);
    if (formatted === current) {
      pushToast(
        t(
          "Code đã gọn gàng (4 dấu cách, không có ký tự lạ).",
          "Code formatting is already clean."
        ),
        "info"
      );
      return;
    }
    if (activeEditorTab === "SCRATCHPAD") {
      setScratchpadCode(formatted);
    } else {
      setCode(formatted);
    }
    pushToast(
      t(
        `✓ Đã chuẩn hóa: ${changes.join(", ")}.`,
        `✓ Formatted: ${changes.join(", ")}.`
      ),
      "success"
    );
  };

  // Feature 3: Download active code as a local .py file
  const handleDownloadPy = () => {
    const content = activeEditorTab === "SCRATCHPAD" ? scratchpadCode : code;
    const rawName =
      activeEditorTab === "SCRATCHPAD"
        ? "nhap_python"
        : (selectedAssignment?.id || "bai_lam").replace(/[^a-zA-Z0-9_-]+/g, "_");
    const blob = new Blob([content], { type: "text/x-python;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${rawName}.py`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast(
      t(`Đã tải xuống tệp ${rawName}.py`, `Downloaded ${rawName}.py`),
      "success"
    );
  };

  // Upload a local .py file into the Python sandbox (nhap.py)
  const handleUploadPyToSandbox = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    // Reset input value so uploading the same file again still triggers onChange
    e.target.value = "";
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".py") && !lowerName.endsWith(".txt")) {
      pushToast(
        t(
          "Vui lòng chọn tệp Python có đuôi .py",
          "Please select a .py Python file"
        ),
        "danger"
      );
      return;
    }

    if (file.size > 512 * 1024) {
      pushToast(
        t(
          "Tệp quá lớn (tối đa 512 KB).",
          "File is too large (max 512 KB)."
        ),
        "danger"
      );
      return;
    }

    try {
      const rawText = await file.text();
      const normalized = rawText
        .replace(/^\uFEFF/, "")
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n");
      handleStopTracing();
      clearEditorErrorMarkers();
      setTranslatedError(null);
      setScratchpadCode(normalized);
      try {
        localStorage.setItem(SCRATCHPAD_LS_KEY, normalized);
      } catch {}
      setActiveEditorTab("SCRATCHPAD");
      pushToast(
        t(
          `Đã tải tệp "${file.name}" vào nhap.py — bấm "Chạy thử" để chạy!`,
          `Loaded "${file.name}" into scratch.py — click Run!`
        ),
        "success"
      );
    } catch {
      pushToast(
        t("Không thể đọc tệp đã chọn.", "Unable to read the selected file."),
        "danger"
      );
    }
  };

  const handleResetCode = () => {
    handleStopTracing();
    setTranslatedError(null);
    if (activeEditorTab === "SCRATCHPAD") {
      setScratchpadCode(DEFAULT_SCRATCHPAD_CODE);
      pushToast(t("Đã đặt lại tab nháp.", "Scratchpad reset."), "info");
      return;
    }
    if (!selectedAssignment) return;
    setCode(selectedAssignment.starterCode);
    setTestResults(null);
    setSyncBadge(t("↺ Đã khôi phục code mẫu", "↺ Reset to starter"));
  };

  const handleManualSave = async () => {
    if (activeEditorTabRef.current === "SCRATCHPAD") {
      try {
        localStorage.setItem(SCRATCHPAD_LS_KEY, scratchpadCodeRef.current);
      } catch {}
      pushToast(
        t(
          "✓ Nháp nhap.py đã được lưu tự động trên máy.",
          "✓ Scratchpad saved locally."
        ),
        "info"
      );
      return;
    }
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    const latestCode = codeRef.current;
    if (computeCodeHash(latestCode) === lastSyncedHashRef.current) {
      setSyncBadge(
        t("✓ Đã đồng bộ sẵn với Cloud", "✓ Already synced with Cloud")
      );
      pushToast(
        t(
          "Code hiện tại đã được đồng bộ sẵn trên Cloud.",
          "Current code is already synced to Cloud."
        ),
        "info"
      );
      return;
    }
    await persistCodeToCloud(latestCode);
  };
  handleManualSaveRef.current = () => {
    void handleManualSave();
  };

  const handleRefreshAssignments = async () => {
    if (isRefreshingAssignments) return;
    setIsRefreshingAssignments(true);
    try {
      const freshList = await getAssignments(true, false);
      setAssignments(freshList);
      if (selectedAssignment) {
        const updated = freshList.find((a) => a.id === selectedAssignment.id);
        if (updated) {
          setSelectedAssignment(updated);
        }
      }
      pushToast(
        t(
          `Đã làm mới ${freshList.length} bài tập từ Cloud`,
          `Refreshed ${freshList.length} exercises from Cloud`
        ),
        "success"
      );
    } catch {
      pushToast(
        t("Không thể làm mới danh sách đề", "Failed to refresh assignments"),
        "danger"
      );
    } finally {
      setIsRefreshingAssignments(false);
    }
  };

  const handleSubmitAndGrade = async () => {
    handleStopTracing();
    setTranslatedError(null);
    clearEditorErrorMarkers();
    if (!selectedAssignment || isGrading) return;
    if (selectedAssignment.testCases.length === 0) {
      pushToast(
        t(
          "Bài này chưa có test case để chấm. Hãy báo giáo viên!",
          "This assignment has no test cases yet."
        ),
        "warn"
      );
      return;
    }
    const targetAsgn = selectedAssignment;
    const submittedCode = code;
    setIsFocusMode(false);
    setIsGrading(true);
    setActiveBottomTab("TEST_CASES");
    if (isCompactViewport) {
      setMobileActivePane("OUTPUT");
    }

    const results = await runTests(submittedCode, targetAsgn.testCases);
    setIsGrading(false);

    // Bị dừng giữa chừng (nút STOP) → không ghi nhận kết quả 0 điểm
    if (results.length === 0) {
      pushToast(t("Đã huỷ lượt chấm bài.", "Grading cancelled."), "info");
      return;
    }

    // Highlight first syntax/runtime error line in Monaco if a test errored out
    const firstStderrResult = results.find((r) => r.stderr);
    if (firstStderrResult?.stderr) {
      const trans = parseAndTranslatePythonError(
        firstStderrResult.stderr,
        submittedCode
      );
      if (trans) setTranslatedError(trans);
    }

    const passedCount = results.filter((r) => r.passed).length;
    const totalCount = results.length;
    const allPassed = totalCount > 0 && passedCount === totalCount;
    const finalStatus: SubmissionStatus = allPassed ? "passed" : "failed";

    if (allPassed) {
      pushToast(
        t(
          `🎉 Xuất sắc! Em đã vượt qua 100% (${passedCount}/${totalCount} test)!`,
          `🎉 Awesome! You passed 100% (${passedCount}/${totalCount} tests)!`
        ),
        "success"
      );
    }

    const prevSub = userSubmissionsMapRef.current[targetAsgn.id];
    if (
      prevSub &&
      computeCodeHash(prevSub.code || "") === computeCodeHash(submittedCode) &&
      prevSub.status === finalStatus &&
      prevSub.passedCount === passedCount &&
      prevSub.totalCount === totalCount
    ) {
      setSyncBadge(
        t(
          "✓ Đã lưu kết quả trước đó (không ghi trùng)",
          "✓ Identical to previous submission (skipped write)"
        )
      );
      return;
    }

    await persistCodeToCloud(
      submittedCode,
      finalStatus,
      passedCount,
      totalCount,
      targetAsgn
    );
  };
  handleSubmitAndGradeRef.current = () => {
    void handleSubmitAndGrade();
  };

  const handleStdinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitInput(stdinValue);
    setStdinValue("");
  };

  // Insert code snippet at current cursor position in Monaco Editor
  const handleInsertSnippetIntoEditor = (snippetText: string) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (editor && monaco) {
      const selection = editor.getSelection();
      const range = selection || new monaco.Range(1, 1, 1, 1);
      editor.executeEdits("student-quick-helper", [
        {
          range,
          text: snippetText + "\n",
          forceMoveMarkers: true,
        },
      ]);
      editor.focus();
    } else {
      setCode((prev) => `${prev}\n${snippetText}\n`);
    }
  };

  // Mobile Quick-Key Bar helper: insert syntax/indent at cursor & optionally place cursor inside pairs
  const handleInsertQuickSymbol = (text: string, cursorBackOffset: number = 0) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (editor && monaco) {
      const selection = editor.getSelection();
      const range = selection || new monaco.Range(1, 1, 1, 1);
      editor.executeEdits("mobile-quick-key", [
        {
          range,
          text,
          forceMoveMarkers: true,
        },
      ]);
      if (cursorBackOffset > 0) {
        const pos = editor.getPosition();
        if (pos) {
          editor.setPosition({
            lineNumber: pos.lineNumber,
            column: Math.max(1, pos.column - cursorBackOffset),
          });
        }
      }
      editor.focus();
    } else {
      setCode((prev) => prev + text);
    }
  };

  const handleTriggerAutocomplete = () => {
    if (editorRef.current) {
      editorRef.current.focus();
      editorRef.current.trigger(
        "keyboard",
        "editor.action.triggerSuggest",
        {}
      );
    }
  };

  // Configure Monaco Editor with Atelier Swiss themes (Warm Cream / Klein Chalk / Dark Matte)
  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    monaco.editor.defineTheme("atelier-dark-matte", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "FF6B47", fontStyle: "bold" },
        { token: "string", foreground: "2EC492" },
        { token: "number", foreground: "FACC15" },
        { token: "comment", foreground: "938F85", fontStyle: "italic" },
        { token: "identifier", foreground: "F3EFE6" },
        { token: "type", foreground: "4D79FF" },
        { token: "delimiter", foreground: "C6C1B6" },
      ],
      colors: {
        "editor.background": "#181815",
        "editor.foreground": "#F3EFE6",
        "editorLineNumber.foreground": "#6A665E",
        "editorLineNumber.activeForeground": "#E5411A",
        "editorCursor.foreground": "#E5411A",
        "editor.selectionBackground": "#E5411A38",
        "editor.lineHighlightBackground": "#1C1C19",
        "editor.lineHighlightBorder": "#00000000",
        "editorIndentGuide.background1": "#262622",
        "editorIndentGuide.activeBackground1": "#44423C",
        "editorWidget.background": "#1C1C19",
        "editorSuggestWidget.background": "#1C1C19",
        "editorSuggestWidget.border": "#44423C",
        "editorSuggestWidget.foreground": "#F3EFE6",
        "editorSuggestWidget.selectedForeground": "#FAF7F0",
        "editorSuggestWidget.selectedBackground": "#2A2925",
        "editorSuggestWidget.highlightForeground": "#FF6B47",
        "editorSuggestWidget.focusHighlightForeground": "#FF6B47",
        "list.hoverBackground": "#242320",
        "list.focusBackground": "#2A2925",
      },
    });

    monaco.editor.defineTheme("atelier-warm-cream", {
      base: "vs",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "C83412", fontStyle: "bold" },
        { token: "string", foreground: "137A58" },
        { token: "number", foreground: "B45309" },
        { token: "comment", foreground: "6A665E", fontStyle: "italic" },
        { token: "identifier", foreground: "161615" },
        { token: "type", foreground: "0038FF" },
        { token: "delimiter", foreground: "3D3B37" },
      ],
      colors: {
        "editor.background": "#FAF7F0",
        "editor.foreground": "#161615",
        "editorLineNumber.foreground": "#938F85",
        "editorLineNumber.activeForeground": "#E5411A",
        "editorCursor.foreground": "#E5411A",
        "editor.selectionBackground": "#E5411A24",
        "editor.lineHighlightBackground": "#F3EFE6",
        "editor.lineHighlightBorder": "#00000000",
        "editorIndentGuide.background1": "#E5DFD2",
        "editorIndentGuide.activeBackground1": "#C9C2B4",
        "editorWidget.background": "#FAF7F0",
        "editorSuggestWidget.background": "#FAF7F0",
        "editorSuggestWidget.border": "#B8B2A6",
        "editorSuggestWidget.foreground": "#161615",
        "editorSuggestWidget.selectedForeground": "#161615",
        "editorSuggestWidget.selectedBackground": "#EAE4D7",
        "editorSuggestWidget.highlightForeground": "#C83412",
        "editorSuggestWidget.focusHighlightForeground": "#C83412",
        "list.hoverBackground": "#F3EFE6",
        "list.focusBackground": "#EAE4D7",
      },
    });

    monaco.editor.defineTheme("atelier-klein-chalk", {
      base: "vs",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "0038FF", fontStyle: "bold" },
        { token: "string", foreground: "137A58" },
        { token: "number", foreground: "C83412" },
        { token: "comment", foreground: "5F6270", fontStyle: "italic" },
        { token: "identifier", foreground: "121317" },
        { token: "type", foreground: "002BD1" },
        { token: "delimiter", foreground: "353742" },
      ],
      colors: {
        "editor.background": "#FAF9F6",
        "editor.foreground": "#121317",
        "editorLineNumber.foreground": "#8B8E9C",
        "editorLineNumber.activeForeground": "#0038FF",
        "editorCursor.foreground": "#0038FF",
        "editor.selectionBackground": "#0038FF22",
        "editor.lineHighlightBackground": "#F2F1EC",
        "editor.lineHighlightBorder": "#00000000",
        "editorIndentGuide.background1": "#E2E1D9",
        "editorIndentGuide.activeBackground1": "#C2C3CC",
        "editorWidget.background": "#FAF9F6",
        "editorSuggestWidget.background": "#FAF9F6",
        "editorSuggestWidget.border": "#B3B5C0",
        "editorSuggestWidget.foreground": "#121317",
        "editorSuggestWidget.selectedForeground": "#121317",
        "editorSuggestWidget.selectedBackground": "#E7E6DF",
        "editorSuggestWidget.highlightForeground": "#0038FF",
        "editorSuggestWidget.focusHighlightForeground": "#0038FF",
        "list.hoverBackground": "#F2F1EC",
        "list.focusBackground": "#E7E6DF",
      },
    });

    monaco.editor.setTheme(monacoThemeName);

    // Register comprehensive Python autocomplete, signature help & hover docs
    registerPythonIntellisense(monaco, lang);

    // Re-measure font metrics once Google Font (JetBrains Mono) finishes loading
    // to prevent vertical baseline shift / misaligned cursor & line numbers
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        monaco.editor.remeasureFonts();
      });
    }

    // Clean up any prior listeners if editor remounts
    editorCleanupRef.current?.();
    const disposables: { dispose: () => void }[] = [];

    const notifyAntiPasteBlocked = () => {
      const now = Date.now();
      if (now - lastPasteToastRef.current < 800) return;
      lastPasteToastRef.current = now;
      pushToast(
        "⚠️ Chống gian lận: Tính năng Dán / Kéo-thả code bị vô hiệu hóa! Học sinh hãy tự gõ code để rèn luyện kỹ năng lập trình.",
        "warn"
      );
    };

    // Anti-Cheat: Chặn phím tắt Dán (Ctrl+V / Cmd+V / Shift+Insert) vào Code Editor
    disposables.push(
      editor.onKeyDown((e: any) => {
        if (!antiPasteRef.current) return;
        const isPaste =
          ((e.ctrlKey || e.metaKey) && e.code === "KeyV") ||
          (e.shiftKey && e.code === "Insert");
        if (isPaste) {
          e.preventDefault();
          e.stopPropagation();
          notifyAntiPasteBlocked();
        }
      })
    );

    // Chặn sự kiện dán chuột (Right-click Paste / Clipboard Paste) và kéo-thả (Drag & Drop) trên DOM của Editor
    const domNode = editor.getDomNode();
    const handleDomPaste = (e: Event) => {
      if (!antiPasteRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      notifyAntiPasteBlocked();
    };
    const handleDomDrop = (e: Event) => {
      if (!antiPasteRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      notifyAntiPasteBlocked();
    };
    if (domNode) {
      domNode.addEventListener("paste", handleDomPaste, true);
      domNode.addEventListener("drop", handleDomDrop, true);
    }

    editorCleanupRef.current = () => {
      disposables.forEach((d) => d.dispose());
      if (domNode) {
        domNode.removeEventListener("paste", handleDomPaste, true);
        domNode.removeEventListener("drop", handleDomDrop, true);
      }
    };

    // Ghi đè lệnh paste của Monaco Editor
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyV, () => {
      if (!antiPasteRef.current) {
        editor.trigger("keyboard", "editor.action.clipboardPasteAction", null);
        return;
      }
      notifyAntiPasteBlocked();
    });

    // Add Ctrl+Enter / Cmd+Enter shortcut to run code (always uses latest handler)
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      handleRunCodeRef.current();
    });

    // Feature 3: Intercept Ctrl+S / Cmd+S to save code instead of browser Save Webpage dialog
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      handleManualSaveRef.current();
    });

    // Feature 3: Ctrl+Shift+Enter / Cmd+Shift+Enter to submit & auto-grade
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
      () => {
        if (activeEditorTabRef.current === "EXERCISE") {
          handleSubmitAndGradeRef.current();
        } else {
          handleRunCodeRef.current();
        }
      }
    );
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchesDiff =
      difficultyFilter === "ALL" ? true : a.difficulty === difficultyFilter;
    const matchesLesson =
      lessonFilter === "ALL" ? true : a.lessonId === lessonFilter;
    const kw = exerciseSearch.trim().toLowerCase();
    const matchesSearch = kw
      ? a.title.toLowerCase().includes(kw) ||
        a.id.toLowerCase().includes(kw) ||
        (PYTHON_CURRICULUM_LESSONS.find((l) => l.id === a.lessonId)?.code || "")
          .toLowerCase()
          .includes(kw)
      : true;
    return matchesDiff && matchesLesson && matchesSearch;
  });

  const completedCount = assignments.filter(
    (a) => userSubmissionsMap[a.id]?.status === "passed"
  ).length;

  const localizedSelected = selectedAssignment
    ? localizeAssignment(selectedAssignment, lang)
    : null;

  const publicTestCases =
    localizedSelected?.testCases.filter((tc) => !tc.isHidden) || [];
  const hiddenTestCount =
    localizedSelected?.testCases.filter((tc) => tc.isHidden).length || 0;

  const progressiveHints = localizedSelected
    ? getProgressiveHints(localizedSelected)
    : [];

  // Compute next recommended assignment for "Làm bài tiếp theo →" button
  const nextAssignment: Assignment | null = (() => {
    if (!selectedAssignment || assignments.length <= 1) return null;
    const currentIdx = assignments.findIndex((a) => a.id === selectedAssignment.id);
    // 1. Prefer next unfinished assignment in the same lesson
    const sameLessonAfter = assignments
      .slice(currentIdx + 1)
      .find(
        (a) =>
          a.lessonId === selectedAssignment.lessonId &&
          userSubmissionsMap[a.id]?.status !== "passed"
      );
    if (sameLessonAfter) return sameLessonAfter;

    const sameLessonAny = assignments.find(
      (a) =>
        a.id !== selectedAssignment.id &&
        a.lessonId === selectedAssignment.lessonId &&
        userSubmissionsMap[a.id]?.status !== "passed"
    );
    if (sameLessonAny) return sameLessonAny;

    // 2. Next unfinished assignment overall
    const overallAfter = assignments
      .slice(currentIdx + 1)
      .find((a) => userSubmissionsMap[a.id]?.status !== "passed");
    if (overallAfter) return overallAfter;

    // 3. Fallback: simply the next assignment in order
    return currentIdx >= 0 && currentIdx + 1 < assignments.length
      ? assignments[currentIdx + 1]
      : null;
  })();

  const showProblemPanel = isCompactViewport
    ? mobileActivePane === "PROBLEM"
    : isLeftPaneOpen && !isFocusMode;
  const showCodePanel = isCompactViewport
    ? mobileActivePane === "CODE"
    : true;
  const showOutputPanel = isCompactViewport
    ? mobileActivePane === "OUTPUT"
    : !isFocusMode;
  const showRightColumn = showCodePanel || showOutputPanel;

  const formatStatusLabel = (st: SubmissionStatus) => {
    if (st === "passed") return t("✓ Đã hoàn thành", "✓ Passed");
    if (st === "failed") return t("✕ Chưa đạt", "✕ Failed");
    return t("◐ Đang làm", "◐ In progress");
  };

  return (
    <div className="relative h-[100dvh] min-h-[480px] w-full overflow-hidden flex flex-col text-primary pb-[60px] md:pb-0">
      <CuttingMatBackdrop stamp="ATELIER · COCOCODE · IDE · 12×7" />

      {/* 1. Student-Friendly Top Status Bar */}
      <div className="relative z-20 shrink-0">
        <TopNavigationBar
          breadcrumb={t(
            "Học Python trực tuyến",
            "Learn Python online"
          )}
          engineState={engineState}
          engineStatusText={statusMessage}
          syncStatus={syncBadge || t("✓ Đã lưu tự động", "✓ Auto-saved")}
          studentProgressText={t(
            `HOÀN THÀNH: ${completedCount}/${assignments.length} BÀI`,
            `COMPLETED: ${completedCount}/${assignments.length}`
          )}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
        />
      </div>

      {/* Compact Viewport Tab Switcher (< 1024px: Mobile / Tablet / 1366 split) */}
      {isCompactViewport && (
        <div
          role="tablist"
          aria-label={t("Chuyển vùng làm việc", "Switch workspace pane")}
          className="relative z-10 px-2 py-1.5 bg-subtle border-b border-grid grid grid-cols-3 gap-1 shrink-0"
        >
          {(
            [
              { id: "PROBLEM", icon: BookOpen, label: t("Đề bài", "Problem") },
              { id: "CODE", icon: Code2, label: t("Viết code", "Code") },
              { id: "OUTPUT", icon: TerminalSquare, label: t("Kết quả", "Output") },
            ] as const
          ).map(({ id, icon: Icon, label }) => {
            const active = mobileActivePane === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileActivePane(id)}
                className={`h-9 px-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  active
                    ? "bg-brand text-on-brand"
                    : "bg-surface text-secondary hover:text-primary border border-grid"
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
                {id === "OUTPUT" && testResults && testResults.length > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : testResults.every((r) => r.passed)
                        ? "bg-success-soft text-success"
                        : "bg-danger-soft text-danger"
                    }`}
                  >
                    {testResults.filter((r) => r.passed).length}/{testResults.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* 2. Main Full-Viewport 3-Pane Split Layout framed over Cutting Mat */}
      <div className="relative z-10 flex-1 min-h-0 overflow-hidden lg:p-3 flex flex-col">
        <div className="flex-1 min-h-0 overflow-hidden bg-grid border border-grid-strong border-t-primary">
          <PanelGroup
            direction="horizontal"
            className="h-full w-full"
          >
          {/* LEFT PANE: Exercise Selector + Problem Specification */}
          {showProblemPanel && (
            <>
              <Panel
                id="problem-pane"
                order={1}
                defaultSize={showRightColumn ? 46 : 100}
                minSize={20}
                className="bg-surface flex flex-col h-full min-w-0"
              >
            {/* Left Pane Header + Popup Trigger */}
            <div className="px-4 py-2.5 bg-subtle border-b border-grid shrink-0 font-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-brand">◆</span>
                  <span className="text-primary font-semibold truncate">
                    {t(
                      `Danh sách bài tập (${assignments.length})`,
                      `EXERCISES (${assignments.length})`
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setExercisePickerOpen(true)}
                  className="text-[11px] font-semibold text-primary hover:bg-brand hover:text-on-brand hover:border-brand px-2.5 py-1 border border-grid-strong bg-surface transition-colors shrink-0"
                >
                  {t("⊞ Chọn bài khác", "⊞ Change exercise")}
                </button>
              </div>
            </div>

            {/* Problem Description */}
            <div
              className={`flex-1 overflow-y-auto p-5 space-y-5 ${
                antiPasteEnabled ? "select-none" : ""
              }`}
              onCopy={(e) => {
                if (antiPasteEnabled) {
                  e.preventDefault();
                  pushToast(
                    "⚠️ Chế độ chống gian lận: Đã khóa tính năng sao chép đề bài nhằm khuyến khích học sinh tự đọc hiểu và làm bài!",
                    "warn"
                  );
                }
              }}
              onContextMenu={(e) => {
                if (antiPasteEnabled) {
                  e.preventDefault();
                }
              }}
              onDragStart={(e) => {
                if (antiPasteEnabled) {
                  e.preventDefault();
                }
              }}
            >
              {localizedSelected ? (
                <>
                  <div className="border-b border-grid pb-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <SectionBadge
                        glyph={localizedSelected.glyph || "◆"}
                        label={`${t("Mức độ", "Level")}: ${localizeDifficulty(
                          localizedSelected.difficulty,
                          lang
                        )}`}
                        className="mb-0"
                      />
                      <span
                        className={`font-mono text-[11px] px-2 py-0.5 border ${
                          submissionStatus === "passed"
                            ? "border-success/40 bg-success/10 text-success"
                            : "border-grid bg-subtle text-secondary"
                        }`}
                      >
                        {formatStatusLabel(submissionStatus)}
                      </span>
                    </div>
                    <h1 className="text-lg font-semibold text-primary tracking-tight">
                      {localizedSelected.title}
                    </h1>
                  </div>

                  {/* Markdown Problem Statement */}
                  <MarkdownRenderer content={localizedSelected.description} />

                  {/* Public Sample Input / Output Blocks */}
                  <div className="space-y-3 pt-2">
                    <div className="font-mono text-xs text-secondary flex items-center justify-between">
                      <span>
                        [▣]{" "}
                        {t("Ví dụ input / output mẫu", "Sample input / output")}
                      </span>
                      <span className="text-muted">
                        +{hiddenTestCount} {t("Test ẩn", "Hidden")}
                      </span>
                    </div>

                    {publicTestCases.map((tc, i) => (
                      <div
                        key={i}
                        className="neo-box-sm bg-subtle font-mono text-xs overflow-hidden"
                      >
                        <div className="px-3 py-1.5 border-b border-grid flex flex-wrap items-center justify-between gap-2 text-[11px] text-secondary bg-surface">
                          <span className="font-semibold text-primary">
                            {t(`Ví dụ mẫu #${i + 1}`, `Example #${i + 1}`)}
                          </span>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              disabled={engineState === "initializing"}
                              onClick={() => handleRunWithInput(tc.input, true)}
                              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-semibold disabled:opacity-40"
                              title={t(
                                "Chạy thử bài làm với dữ liệu ví dụ này",
                                "Run your code with this sample input"
                              )}
                            >
                              <Play size={10} fill="currentColor" />
                              <span>{t("Chạy thử", "Try it")}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(tc.input);
                                pushToast(
                                  t("Đã sao chép input mẫu.", "Copied sample input."),
                                  "info"
                                );
                              }}
                              className="text-brand hover:underline"
                            >
                              {t("Sao chép input", "Copy input")}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 bg-grid gap-[1px]">
                          <div className="bg-surface p-3">
                            <div className="text-[10px] text-muted mb-1">
                              {t("Dữ liệu nhập (input)", "Input")}
                            </div>
                            <pre className="text-primary whitespace-pre-wrap">
                              {tc.input || t("(trống)", "(empty)")}
                            </pre>
                          </div>
                          <div className="bg-surface p-3">
                            <div className="text-[10px] text-muted mb-1">
                              {t("Kết quả in ra (output)", "Expected output")}
                            </div>
                            <pre className="text-emerald-500 whitespace-pre-wrap">
                              {tc.expectedOutput}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Progressive Hints (Gợi ý mở dần - 0 Firebase cost) */}
                  {progressiveHints.length > 0 && (
                    <div className="pt-2 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-mono text-xs text-amber-500 font-bold">
                          <Lightbulb size={15} />
                          <span>
                            {t("Gợi ý mở dần (khi bí ý tưởng)", "Progressive Hints")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {revealedHintsCount > 0 && (
                            <button
                              type="button"
                              onClick={() => setRevealedHintsCount(0)}
                              className="text-[11px] font-mono text-muted hover:text-primary transition-colors"
                            >
                              {t("Ẩn gợi ý", "Hide")}
                            </button>
                          )}
                          {revealedHintsCount < progressiveHints.length && (
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedHintsCount((c) =>
                                  Math.min(c + 1, progressiveHints.length)
                                )
                              }
                              className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-black font-mono text-[11px] font-semibold transition-colors"
                            >
                              💡{" "}
                              {t(
                                `Xem gợi ý (${revealedHintsCount}/${progressiveHints.length})`,
                                `Show hint (${revealedHintsCount}/${progressiveHints.length})`
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {revealedHintsCount > 0 && (
                        <div className="space-y-2">
                          {progressiveHints
                            .slice(0, revealedHintsCount)
                            .map((hint) => (
                              <div
                                key={hint.level}
                                className="p-3 bg-amber-500/10 border border-amber-500/30 text-xs leading-relaxed animate-in fade-in duration-150"
                              >
                                <div className="font-bold text-amber-500 mb-1">
                                  {lang === "vi" ? hint.titleVi : hint.titleEn}
                                </div>
                                <p className="text-primary">
                                  {lang === "vi" ? hint.contentVi : hint.contentEn}
                                </p>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="font-mono text-xs text-muted">
                  {t(
                    "Chọn một bài tập để bắt đầu...",
                    "Select an assignment to begin..."
                  )}
                </div>
              )}
            </div>
          </Panel>

          {/* 1px Vertical Structural Hairline Handle */}
          {showRightColumn && (
            <PanelResizeHandle className="w-[1px] bg-grid hover:bg-brand transition-colors cursor-col-resize" />
          )}
        </>
      )}

      {/* CENTER + RIGHT/BOTTOM PANES: Monaco Editor & Interactive Terminal */}
      {showRightColumn && (
      <Panel id="editor-pane" order={2} defaultSize={showProblemPanel ? 54 : 100} minSize={25} className="min-w-0">
        <PanelGroup direction="vertical" className="h-full w-full">
              {/* CENTER PANE: Monaco Code Editor */}
              {showCodePanel && (
              <Panel
                id="code-panel"
                order={1}
                defaultSize={showOutputPanel ? 62 : 100}
                minSize={28}
                className="bg-terminal flex flex-col"
              >
                {/* Row 1: Primary Editor Action Toolbar (Responsive for mobile & zoom) */}
                <div className="min-h-[44px] h-auto py-1.5 px-2 sm:px-3 bg-surface border-b border-grid flex flex-wrap items-center justify-between font-mono text-xs shrink-0 gap-1.5 sm:gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Nút Thu gọn / Mở rộng Đề bài (Desktop) */}
                    {!isCompactViewport && !isFocusMode && (
                      <button
                        type="button"
                        onClick={toggleLeftPane}
                        title={
                          isLeftPaneOpen
                            ? t("Thu gọn đề bài để mở rộng khung code", "Collapse problem panel")
                            : t("Mở lại đề bài tập", "Show problem panel")
                        }
                        className="neo-btn px-2.5 py-1 bg-subtle border border-grid hover:border-brand text-secondary hover:text-primary transition-colors flex items-center gap-1.5 shrink-0"
                      >
                        <span className="text-brand font-bold">{isLeftPaneOpen ? "◀" : "▶"}</span>
                        <span className="font-semibold text-xs">
                          {isLeftPaneOpen ? t("Ẩn đề", "Hide problem") : t("Xem đề", "Show problem")}
                        </span>
                      </button>
                    )}

                    {/* Nút Chế độ Tập trung (Toàn màn hình Editor) */}
                    {!isCompactViewport && (
                      <button
                        type="button"
                        onClick={() => setIsFocusMode((prev) => !prev)}
                        title={
                          isFocusMode
                            ? t("Thoát chế độ tập trung (Esc)", "Exit focus mode (Esc)")
                            : t("Phóng to toàn màn hình khung viết code", "Focus mode (fullscreen editor)")
                        }
                        className={`neo-btn px-2.5 py-1 border transition-colors flex items-center gap-1.5 shrink-0 ${
                          isFocusMode
                            ? "bg-brand text-on-brand border-brand"
                            : "bg-subtle border-grid hover:border-brand text-secondary hover:text-primary"
                        }`}
                      >
                        {isFocusMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                        <span className="font-semibold text-xs hidden sm:inline">
                          {isFocusMode ? t("Thoát tập trung", "Exit focus") : t("Tập trung", "Focus")}
                        </span>
                      </button>
                    )}

                    {/* Feature 5: File Tabs (bai_lam.py | nhap.py) */}
                    <div
                      role="tablist"
                      aria-label={t("Chọn tệp code", "Switch editor file")}
                      className="inline-flex items-center border border-grid-strong bg-subtle shrink-0"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeEditorTab === "EXERCISE"}
                        onClick={() => setActiveEditorTab("EXERCISE")}
                        className={`px-2.5 py-1 inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
                          activeEditorTab === "EXERCISE"
                            ? "bg-primary text-ink-inverse"
                            : "text-secondary hover:text-primary hover:bg-surface"
                        }`}
                      >
                        <FileCode2 size={12} />
                        <span>bai_lam.py</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeEditorTab === "SCRATCHPAD"}
                        onClick={() => setActiveEditorTab("SCRATCHPAD")}
                        title={t(
                          "Nháp Python tự do (không ảnh hưởng bài nộp)",
                          "Python scratchpad (local only)"
                        )}
                        className={`px-2.5 py-1 border-l border-grid-strong inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
                          activeEditorTab === "SCRATCHPAD"
                            ? "bg-primary text-ink-inverse"
                            : "text-secondary hover:text-primary hover:bg-surface"
                        }`}
                      >
                        <NotebookPen size={12} />
                        <span>{t("nhap.py", "scratch.py")}</span>
                      </button>
                    </div>

                    {/* Hidden file input & Upload .py button for Sandbox (nhap.py) */}
                    <input
                      ref={sandboxFileInputRef}
                      type="file"
                      accept=".py,.txt,text/x-python,text/plain"
                      onChange={handleUploadPyToSandbox}
                      className="hidden"
                      aria-hidden="true"
                    />
                    {activeEditorTab === "SCRATCHPAD" && (
                      <button
                        type="button"
                        onClick={() => sandboxFileInputRef.current?.click()}
                        title={t(
                          "Tải tệp .py từ máy tính vào nhap.py để chạy thử",
                          "Upload a local .py file into scratch.py"
                        )}
                        className="px-2.5 py-1 border border-brand bg-brand-soft text-brand-text hover:bg-brand hover:text-on-brand inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors shrink-0"
                      >
                        <Upload size={12} />
                        <span>{t("Tải .py lên", "Upload .py")}</span>
                      </button>
                    )}

                    {/* Feature 4: Live lint count indicator */}
                    {liveLintIssues.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleJumpToLine(liveLintIssues[0].line)}
                        title={
                          lang === "vi"
                            ? `Dòng ${liveLintIssues[0].line}: ${liveLintIssues[0].messageVi}`
                            : `Line ${liveLintIssues[0].line}: ${liveLintIssues[0].messageEn}`
                        }
                        className="px-2 py-1 border border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-[11px] inline-flex items-center gap-1 shrink-0 tabular-nums hover:bg-amber-500/20 transition-colors"
                      >
                        <AlertTriangle size={12} />
                        <span>{liveLintIssues.length}</span>
                      </button>
                    )}

                    {/* Bộ công cụ Zoom / Chỉnh cỡ chữ */}
                    <div className="flex items-center border border-grid bg-subtle shrink-0">
                      <button
                        type="button"
                        onClick={handleZoomOut}
                        disabled={editorFontSize <= 10}
                        title={t("Thu nhỏ cỡ chữ (A-)", "Zoom out code font size (A-)")}
                        className="px-2 py-1 text-secondary hover:text-primary hover:bg-surface border-r border-grid disabled:opacity-30 font-bold transition-colors"
                      >
                        A-
                      </button>
                      <button
                        type="button"
                        onClick={handleResetZoom}
                        title={t(
                          "Cỡ chữ hiện tại - Bấm để đặt lại về 14px",
                          "Current font size - Click to reset to 14px"
                        )}
                        className="px-2 py-1 text-primary hover:text-brand font-semibold text-[11px] min-w-[38px] text-center transition-colors"
                      >
                        {editorFontSize}px
                      </button>
                      <button
                        type="button"
                        onClick={handleZoomIn}
                        disabled={editorFontSize >= 32}
                        title={t("Phóng to cỡ chữ (A+)", "Zoom in code font size (A+)")}
                        className="px-2 py-1 text-secondary hover:text-primary hover:bg-surface border-l border-grid disabled:opacity-30 font-bold transition-colors"
                      >
                        A+
                      </button>
                    </div>

                    {/* Nút Sổ tay hàm Python */}
                    <button
                      type="button"
                      onClick={() => setCheatSheetOpen(true)}
                      title={t("Mở sổ tay tra cứu hàm Python cơ bản", "Open Python Cheat Sheet")}
                      className="px-2.5 py-1 bg-subtle border border-grid hover:border-brand text-secondary hover:text-primary transition-colors flex items-center gap-1 shrink-0"
                    >
                      <span>📖</span>
                      <span className="hidden sm:inline">{t("Sổ tay hàm", "Cheat sheet")}</span>
                    </button>
                  </div>

                  {/* Primary Execution & Cloud Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      onClick={handleRunCode}
                      disabled={engineState === "initializing"}
                      title={t("Chạy thử chương trình (Ctrl+Enter)", "Run program (Ctrl+Enter)")}
                      className="btn btn-sm btn-success"
                    >
                      <Play size={15} fill="currentColor" />
                      <span>{t("Chạy thử", "Run")}</span>
                    </button>

                    <button
                      onClick={handleSubmitAndGrade}
                      disabled={
                        isGrading ||
                        engineState === "initializing" ||
                        activeEditorTab === "SCRATCHPAD"
                      }
                      title={
                        activeEditorTab === "SCRATCHPAD"
                          ? t(
                              "Chuyển về bai_lam.py để nộp bài chấm điểm",
                              "Switch to bai_lam.py to submit"
                            )
                          : t(
                              "Nộp bài và chấm điểm tự động (Ctrl+Shift+Enter)",
                              "Submit and auto-grade (Ctrl+Shift+Enter)"
                            )
                      }
                      className="btn btn-sm btn-primary disabled:opacity-45"
                    >
                      {isGrading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                      <span>{isGrading ? t("Đang chấm...", "Grading...") : t("Nộp bài", "Submit")}</span>
                    </button>

                    <button
                      onClick={isTracing ? handleStopTracing : handleInitiateTrace}
                      disabled={engineState === "initializing" || isTraceLoading}
                      title={t("Chạy từng dòng và xem giá trị biến thay đổi", "Step through code and watch variables")}
                      className={`btn btn-sm ${isTracing ? "bg-warn-soft text-warn" : "btn-secondary"}`}
                    >
                      {isTraceLoading ? <Loader2 size={15} className="animate-spin" /> : <ScanSearch size={15} />}
                      <span>
                        {isTraceLoading
                          ? t("Đang nạp...", "Loading...")
                          : isTracing
                          ? t("Thoát soi biến", "Exit tracer")
                          : t("Soi biến", "Trace")}
                      </span>
                    </button>

                    <span className="w-px h-6 bg-grid mx-0.5" aria-hidden />

                    <button
                      onClick={() => {
                        stopExecution();
                        handleStopTracing();
                      }}
                      title={t("Dừng chương trình ngay (khi bị lặp vô hạn)", "Stop the program now")}
                      aria-label={t("Dừng", "Stop")}
                      className="btn btn-sm btn-ghost hover:!text-danger"
                    >
                      <Square size={14} fill="currentColor" />
                      <span className="hidden xl:inline">{t("Dừng", "Stop")}</span>
                    </button>

                    <button
                      onClick={handleResetCode}
                      title={t("Đặt lại về code ban đầu", "Reset to starter code")}
                      aria-label={t("Làm lại", "Reset")}
                      className="btn btn-sm btn-ghost"
                    >
                      <RotateCcw size={15} />
                      <span className="hidden xl:inline">{t("Làm lại", "Reset")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleFormatCode}
                      title={t(
                        "Chuẩn hóa thụt lề (Tab → 4 dấu cách, đổi ngoặc cong)",
                        "Format indentation (tabs to 4 spaces, fix curly quotes)"
                      )}
                      aria-label={t("Thụt lề", "Format")}
                      className="btn btn-sm btn-ghost"
                    >
                      <AlignLeft size={14} />
                      <span className="hidden xl:inline">{t("Thụt lề", "Format")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPy}
                      title={t("Tải code về máy (.py)", "Download .py file")}
                      aria-label={t("Tải .py", "Download .py")}
                      className="btn btn-sm btn-ghost"
                    >
                      <Download size={14} />
                      <span className="hidden xl:inline">.py</span>
                    </button>

                    <button
                      onClick={handleManualSave}
                      title={t("Lưu bài làm (Ctrl+S)", "Save code (Ctrl+S)")}
                      aria-label={t("Lưu", "Save")}
                      className="btn btn-sm btn-ghost"
                    >
                      <Save size={15} />
                      <span className="hidden xl:inline">{t("Lưu", "Save")}</span>
                    </button>
                  </div>
                </div>

                {/* Feature 1: Auto-warning banner for input("prompt") breaking auto-grading */}
                {inputPromptIssue && (
                  <div className="px-3 py-1.5 bg-amber-500/10 border-b border-amber-500/40 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] shrink-0">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 min-w-0">
                      <AlertTriangle size={13} className="shrink-0" />
                      <span className="leading-snug">
                        {t(
                          `Phát hiện input("...") ở dòng ${inputPromptIssue.lines.join(", ")} — dễ làm sai kết quả khi chấm tự động.`,
                          `Detected input("...") on line(s) ${inputPromptIssue.lines.join(", ")} — may fail auto-grading.`
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleFixInputPrompts}
                      className="px-2.5 py-0.5 bg-amber-500 text-black font-bold hover:opacity-90 transition-opacity shrink-0"
                    >
                      {t("Sửa thành input()", "Fix to input()")}
                    </button>
                  </div>
                )}

                {/* Monaco Editor Surface with Active IntelliSense & Parameter Hints */}
                <div
                  onKeyDown={(e) => e.stopPropagation()}
                  className="flex-1 relative overflow-hidden bg-surface"
                >
                  <Editor
                    height="100%"
                    language="python"
                    theme={monacoThemeName}
                    value={activeEditorCode}
                    onChange={(val) => {
                      if (activeEditorTab === "SCRATCHPAD") {
                        setScratchpadCode(val ?? "");
                      } else {
                        setCode(val ?? "");
                      }
                      if (errorDecorationsRef.current.length > 0) {
                        clearEditorErrorMarkers();
                      }
                    }}
                    onMount={handleEditorMount}
                    options={{
                      // Disable Chrome EditContext bug so Spacebar & Vietnamese Unikey/Telex work 100% smoothly
                      editContext: false,
                      fontSize: editorFontSize,
                      fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
                      fontLigatures: false,
                      // Let Monaco compute optimal lineHeight automatically so code, cursor & line numbers stay perfectly aligned (and scale with zoom)
                      lineHeight: 0,
                      mouseWheelZoom: true,
                      minimap: { enabled: false },
                      glyphMargin: !isCompactViewport,
                      lineNumbersMinChars: isCompactViewport ? 3 : 5,
                      folding: !isCompactViewport,
                      wordWrap: isCompactViewport ? "on" : "off",
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 4,
                      insertSpaces: true,
                      bracketPairColorization: { enabled: true },
                      padding: { top: 14, bottom: 14 },
                      renderLineHighlight: "all",
                      cursorBlinking: "smooth",
                      smoothScrolling: true,
                      // Balanced IntelliSense & Parameter Hints (VS Code / Pylance style)
                      quickSuggestions: {
                        other: "on",
                        comments: "off",
                        strings: "off",
                      },
                      quickSuggestionsDelay: 120,
                      suggestOnTriggerCharacters: true,
                      acceptSuggestionOnCommitCharacter: false,
                      acceptSuggestionOnEnter: "smart",
                      tabCompletion: "on",
                      wordBasedSuggestions: "off",
                      snippetSuggestions: "bottom",
                      autoClosingBrackets: "languageDefined",
                      autoClosingQuotes: "languageDefined",
                      autoSurround: "languageDefined",
                      parameterHints: {
                        enabled: true,
                        cycle: true,
                      },
                      suggest: {
                        showFunctions: true,
                        showKeywords: true,
                        showSnippets: true,
                        showMethods: true,
                        showVariables: true,
                        preview: false,
                        filterGraceful: true,
                        localityBonus: true,
                        shareSuggestSelections: true,
                      },
                    }}
                  />
                </div>

                {/* Mobile Python Quick-Key Bar (Tab, :, (), "", [], #, print, input) */}
                <div
                  className="lg:hidden shrink-0 px-2 py-1.5 bg-subtle border-t border-grid flex items-center gap-1.5 overflow-x-auto no-scrollbar"
                  aria-label={t("Phím gõ nhanh Python", "Python quick keys")}
                >
                  {[
                    { label: "⇥ Tab", text: "    ", back: 0 },
                    { label: ":", text: ":", back: 0 },
                    { label: "()", text: "()", back: 1 },
                    { label: '""', text: '""', back: 1 },
                    { label: "''", text: "''", back: 1 },
                    { label: "=", text: " = ", back: 0 },
                    { label: "_", text: "_", back: 0 },
                    { label: "[]", text: "[]", back: 1 },
                    { label: "#", text: "# ", back: 0 },
                    { label: "print()", text: "print()", back: 1 },
                    { label: "input()", text: "input()", back: 1 },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleInsertQuickSymbol(item.text, item.back)}
                      className="h-8 min-w-[36px] px-2.5 bg-surface border border-grid font-code text-xs font-bold text-primary active:bg-brand active:text-on-brand shrink-0"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </Panel>
              )}

              {/* 1px Horizontal Structural Hairline Handle */}
              {showCodePanel && showOutputPanel && (
                <PanelResizeHandle className="h-[1px] bg-grid hover:bg-brand transition-colors cursor-row-resize" />
              )}

              {/* BOTTOM PANE: Interactive Terminal & Test Suite Results */}
              {showOutputPanel && (
              <Panel
                id="output-panel"
                order={2}
                defaultSize={showCodePanel ? 38 : 100}
                minSize={20}
                className="bg-terminal text-primary flex flex-col"
              >
                {/* Terminal Header Tabs (Responsive for high browser zoom / scaling) */}
                <div className="min-h-[44px] h-auto py-1.5 px-3 bg-subtle border-b border-grid flex flex-wrap items-center justify-between text-xs shrink-0 gap-1.5">
                  <div role="tablist" className="flex flex-wrap items-center gap-1 shrink-0">
                    {(
                      [
                        { id: "CONSOLE", icon: TerminalSquare, label: t("Kết quả chạy", "Output") },
                        { id: "TEST_CASES", icon: ListChecks, label: t("Chấm điểm", "Tests") },
                        { id: "TRACER", icon: ScanSearch, label: t("Soi biến", "Tracer") },
                      ] as const
                    ).map(({ id, icon: Icon, label }) => {
                      const active = activeBottomTab === id;
                      return (
                        <button
                          key={id}
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveBottomTab(id)}
                          className={`h-8 px-3 text-[13px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
                            active
                              ? "bg-surface text-primary border border-grid-strong"
                              : "text-secondary hover:text-primary"
                          }`}
                        >
                          <Icon size={15} className={active ? "text-brand" : ""} />
                          <span>{label}</span>
                          {id === "CONSOLE" && engineState === "awaiting_input" && (
                            <span className="chip chip-brand animate-pulse !py-0">
                              {t("Chờ nhập", "Input")}
                            </span>
                          )}
                          {id === "TEST_CASES" && testResults && testResults.length > 0 && (
                            <span
                              className={`chip !py-0 tabular-nums ${
                                testResults.every((r) => r.passed) ? "chip-success" : "chip-danger"
                              }`}
                            >
                              {testResults.filter((r) => r.passed).length}/{testResults.length}
                            </span>
                          )}
                          {id === "TRACER" && isTracing && (
                            <span className="chip chip-warn !py-0 tabular-nums">
                              {currentStepIdx + 1}/{traceSteps.length}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-muted shrink-0">
                    <span className="hidden xl:inline">
                      {t(
                        "Ctrl+S lưu • Ctrl+Enter chạy • Ctrl+Shift+Enter nộp",
                        "Ctrl+S save • Ctrl+Enter run • Ctrl+Shift+Enter submit"
                      )}
                    </span>
                    {activeBottomTab === "CONSOLE" && (
                      <button
                        type="button"
                        onClick={() => setCustomInputOpen((prev) => !prev)}
                        className={`btn btn-sm h-8 font-mono text-[11px] ${
                          customInputOpen || customInputText.trim().length > 0
                            ? "bg-brand-soft text-brand-text border border-brand"
                            : "btn-ghost"
                        }`}
                        title={t(
                          "Mở ô nhập nhiều dòng Input sẵn để tái sử dụng mỗi lần Chạy",
                          "Open multi-line preset stdin input"
                        )}
                      >
                        {t("Input sẵn", "Preset input")}
                      </button>
                    )}
                    <button onClick={clearConsole} className="btn btn-ghost btn-sm h-8">
                      <Eraser size={14} />
                      {t("Xoá màn hình", "Clear")}
                    </button>
                  </div>
                </div>

                {/* Tab 1: Interactive Console Output + Stdin Input Prompt */}
                {activeBottomTab === "CONSOLE" && (
                  <div className="flex-1 overflow-y-auto p-4 font-code text-[13px] leading-relaxed space-y-1 bg-terminal">
                    {/* Feature 2: Multi-line Preset Custom Input Box */}
                    {customInputOpen && (
                      <div className="mb-3 p-2.5 bg-subtle border border-grid-strong font-mono text-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-primary font-semibold text-[11px]">
                            {t(
                              "Input sẵn (mỗi dòng tương ứng 1 lệnh input())",
                              "Preset stdin (one line per input() call)"
                            )}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {customInputText.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setCustomInputText("")}
                                className="px-2 py-0.5 border border-grid bg-surface text-muted hover:text-primary text-[11px]"
                              >
                                {t("Xóa", "Clear")}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={engineState === "initializing"}
                              onClick={() => handleRunWithInput(customInputText)}
                              className="px-2.5 py-0.5 bg-emerald-600 text-white font-semibold hover:opacity-90 disabled:opacity-40 inline-flex items-center gap-1 text-[11px]"
                            >
                              <Play size={10} fill="currentColor" />
                              <span>{t("Chạy với Input này", "Run with input")}</span>
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={3}
                          value={customInputText}
                          onChange={(e) => setCustomInputText(e.target.value)}
                          placeholder={t("VD:\n5\n10", "e.g.\n5\n10")}
                          className="w-full p-2 bg-surface border border-grid text-primary font-mono text-xs focus:outline-none focus:border-brand resize-y"
                        />
                      </div>
                    )}

                    {/* Feature 4: Friendly Error Translator Banner */}
                    {translatedError && (
                      <div className="mb-4 p-3.5 bg-danger-soft border border-danger/30 font-sans animate-in fade-in duration-200">
                        <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-danger/20">
                          <div className="flex flex-wrap items-center gap-2 font-mono">
                            <span className="px-1.5 py-0.5 bg-danger text-white rounded font-bold text-[10px]">
                              🎯 Giải thích lỗi
                            </span>
                            <span className="text-danger font-bold text-xs">
                              {translatedError.titleVi}
                            </span>
                            {translatedError.lineNumber && (
                              <span className="px-2 py-0.5 bg-brand/20 border border-brand/40 text-danger text-[10px] font-semibold">
                                DÒNG {translatedError.lineNumber}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {translatedError.lineNumber && (
                              <button
                                onClick={() => handleJumpToLine(translatedError.lineNumber!)}
                                className="px-2.5 py-1 bg-danger text-white rounded text-[11px] font-mono font-semibold hover:opacity-90 transition-opacity flex items-center gap-1"
                              >
                                <span>🔍</span>
                                <span>Xem dòng {translatedError.lineNumber} trong Code</span>
                              </button>
                            )}
                            <button
                              onClick={() => setTranslatedError(null)}
                              title={t("Đóng hộp giải thích lỗi", "Dismiss")}
                              className="text-muted hover:text-primary px-1.5 py-0.5 text-xs font-mono"
                            >
                              ✕
                            </button>
                          </div>
                        </div>

                        <div className="mt-2.5 space-y-2 text-xs">
                          <p className="text-primary leading-relaxed">
                            <span className="font-semibold text-danger">📌 Giải thích chi tiết: </span>
                            {translatedError.descriptionVi}
                          </p>

                          <div className="p-2 bg-emerald-500/10 border-l-2 border-emerald-500 text-emerald-400 font-mono text-[11px] leading-relaxed">
                            <span className="font-bold text-success">💡 Gợi ý khắc phục: </span>
                            {translatedError.suggestionVi}
                          </div>

                          {(translatedError.wrongExample || translatedError.correctExample) && (
                            <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 font-mono text-[11px]">
                              {translatedError.wrongExample && (
                                <div className="p-2 bg-black/40 border border-brand/30">
                                  <div className="text-danger font-bold mb-1">✕ Code chưa đúng:</div>
                                  <pre className="text-muted whitespace-pre-wrap">{translatedError.wrongExample}</pre>
                                </div>
                              )}
                              {translatedError.correctExample && (
                                <div className="p-2 bg-black/40 border border-emerald-500/40">
                                  <div className="text-emerald-400 font-bold mb-1">✓ Nên sửa thành:</div>
                                  <pre className="text-success whitespace-pre-wrap">{translatedError.correctExample}</pre>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {consoleLogs.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start gap-3 leading-relaxed"
                      >
                        <span className="text-muted select-none shrink-0 text-[11px]">
                          [{entry.timestamp}]
                        </span>
                        <pre
                          className={`whitespace-pre-wrap break-all font-mono flex-1 ${
                            entry.type === "stderr"
                              ? "text-brand"
                              : entry.type === "success"
                              ? "text-emerald-500"
                              : entry.type === "system"
                              ? "text-muted font-semibold"
                              : entry.type === "stdin-prompt"
                              ? "text-amber-500"
                              : entry.type === "stdin-echo"
                              ? "text-sky-500"
                              : "text-primary"
                          }`}
                        >
                          {entry.text}
                        </pre>
                      </div>
                    ))}

                    {/* Interactive input() Form when Python blocks on input() */}
                    {inputPrompt !== null && (
                      <form
                        onSubmit={handleStdinSubmit}
                        className="mt-3 p-3 bg-subtle border-2 border-brand flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                      >
                        <span className="text-brand font-semibold shrink-0 text-xs">
                          {t("Nhập dữ liệu cho input() >", "STDIN >")}
                        </span>
                        <input
                          ref={stdinInputRef}
                          type="text"
                          value={stdinValue}
                          onChange={(e) => setStdinValue(e.target.value)}
                          placeholder={
                            inputPrompt
                              ? `${inputPrompt} ${t(
                                  "(Nhập giá trị rồi nhấn Enter)",
                                  "(Type value and press Enter)"
                                )}`
                              : t(
                                  "Nhập giá trị từ bàn phím rồi nhấn Enter (VD: 100)...",
                                  "Type input value and press Enter..."
                                )
                          }
                          className="flex-1 bg-surface border border-grid px-3 py-2 sm:py-1 font-mono text-xs text-primary focus:outline-none focus:border-brand"
                        />
                        <button
                          type="submit"
                          className="h-9 sm:h-auto px-3.5 py-1.5 bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity shrink-0"
                        >
                          {t("Gửi dữ liệu [↵]", "Send [↵]")}
                        </button>
                      </form>
                    )}

                    <div ref={consoleEndRef} />
                  </div>
                )}

                {/* Tab 2: Automated Test Case Execution Results Table */}
                {activeBottomTab === "TEST_CASES" && (
                  <div className="flex-1 overflow-y-auto p-4 font-mono text-xs bg-terminal">
                    {!testResults ? (
                      <div className="h-full flex flex-col items-center justify-center text-center p-6 border border-grid bg-subtle">
                        <div className="text-brand text-base mb-2">[◆]</div>
                        <div className="text-primary font-semibold mb-1">
                          {t(
                            "Bạn chưa chấm điểm bài tập này",
                            "No grading results yet"
                          )}
                        </div>
                        <p className="text-secondary max-w-md mb-4">
                          {t("Hãy nhấn nút ", "Click ")}
                          <span className="text-brand font-semibold">
                            {t("✓ Nộp bài & chấm điểm", "✓ Submit & grade")}
                          </span>{" "}
                          {t(
                            `để hệ thống tự động kiểm tra bài làm của bạn với ${
                              localizedSelected?.testCases.length || 0
                            } bộ dữ liệu mẫu.`,
                            `to test your program against all ${
                              localizedSelected?.testCases.length || 0
                            } test cases.`
                          )}
                        </p>
                        <button
                          onClick={handleSubmitAndGrade}
                          className="px-5 py-2.5 bg-brand text-white font-semibold hover:opacity-90 transition-opacity"
                        >
                          [✓]{" "}
                          {t(
                            "Chấm điểm bài làm ngay",
                            "Grade my solution now"
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Summary / Celebration Banner */}
                        {(() => {
                          const allPassed =
                            testResults.length > 0 &&
                            testResults.every((r) => r.passed);
                          return (
                            <div
                              className={`neo-box-sm flex flex-wrap items-center justify-between gap-3 p-3.5 ${
                                allPassed
                                  ? "bg-emerald-500/10 border-emerald-500/50"
                                  : "bg-subtle"
                              }`}
                            >
                              <div className="flex flex-wrap items-center gap-3">
                                <span
                                  className={`text-sm font-bold flex items-center gap-1.5 ${
                                    allPassed ? "text-emerald-500" : "text-brand"
                                  }`}
                                >
                                  {allPassed && <Sparkles size={16} />}
                                  {allPassed
                                    ? t(
                                        "🎉 Chúc mừng! Em đã hoàn thành xuất sắc 100% các test!",
                                        "🎉 Congratulations! All test cases passed!"
                                      )
                                    : t(
                                        "✕ Một số test chưa đúng, hãy xem đối chiếu bên dưới",
                                        "✕ Some test cases failed, check the diff below"
                                      )}
                                </span>
                                <span className="text-grid-strong">|</span>
                                <span className="text-secondary font-semibold">
                                  {t("Điểm đạt:", "SCORE:")}{" "}
                                  <strong className="text-primary">
                                    {testResults.filter((r) => r.passed).length} /{" "}
                                    {testResults.length}
                                  </strong>
                                </span>
                              </div>

                              <div className="flex items-center gap-2.5">
                                <span className="text-muted text-[11px]">
                                  {testResults
                                    .reduce((acc, r) => acc + r.durationMs, 0)
                                    .toFixed(1)}
                                  ms
                                </span>
                                {allPassed && nextAssignment && (
                                  <button
                                    type="button"
                                    onClick={() => handleSelectAssignment(nextAssignment)}
                                    className="btn btn-sm btn-success"
                                  >
                                    <span>{t("Làm bài tiếp theo", "Next exercise")}</span>
                                    <ArrowRight size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        {/* Top Wrong Answer Diagnostic Highlight + Visual Output Diff */}
                        {(() => {
                          const firstFailed = testResults.find(
                            (r) => !r.passed && !r.isHidden && !r.stderr
                          );
                          if (!firstFailed) return null;
                          const diag = diagnose(
                            firstFailed.expectedOutput,
                            firstFailed.actualOutput
                          );
                          const diffSummary = computeOutputDiff(
                            firstFailed.expectedOutput,
                            firstFailed.actualOutput
                          );
                          const showWs = diffSummary.hasWhitespaceIssue;
                          const renderText = (s: string) =>
                            showWs ? visualizeWhitespace(s) : s;

                          return (
                            <div className="space-y-3">
                              <div className="neo-box-sm p-3 bg-amber-500/10 border-amber-500/40 text-xs font-sans flex items-start gap-2.5">
                                <span className="text-amber-500 font-bold text-sm shrink-0">
                                  💡
                                </span>
                                <div>
                                  <div className="font-bold text-amber-500">
                                    Chẩn đoán nhanh (Test #{firstFailed.index}):{" "}
                                    {diag.titleVi}
                                  </div>
                                  <p className="text-secondary mt-0.5">
                                    {diag.messageVi}
                                  </p>
                                  {diag.suggestionVi && (
                                    <p className="text-emerald-500 font-mono text-[11px] mt-1">
                                      ↳ Gợi ý: {diag.suggestionVi}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Visual Expected vs Actual Diff View */}
                              <div className="neo-box-sm overflow-hidden bg-surface">
                                <div className="px-3 py-2 bg-subtle border-b border-grid flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                  <span className="font-bold text-primary">
                                    🔍{" "}
                                    {t(
                                      `So sánh từng ký tự — Test #${firstFailed.index}`,
                                      `Visual Output Diff — Test #${firstFailed.index}`
                                    )}
                                  </span>
                                  <div className="flex items-center gap-2 text-[10px] text-muted">
                                    {showWs && (
                                      <span className="px-1.5 py-0.5 bg-amber-500/15 text-amber-500 rounded font-semibold">
                                        {t("· = dấu cách thừa/thiếu", "· = space")}
                                      </span>
                                    )}
                                    <span className="text-emerald-500 font-semibold">
                                      ■ {t("Đáp án đúng", "Expected")}
                                    </span>
                                    <span className="text-rose-500 font-semibold">
                                      ■ {t("Code em in ra", "Your output")}
                                    </span>
                                  </div>
                                </div>

                                <div className="divide-y divide-grid font-code text-xs">
                                  {diffSummary.lines.map((dl) => (
                                    <div
                                      key={dl.lineNumber}
                                      className={`grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-grid ${
                                        dl.status === "equal"
                                          ? "opacity-75"
                                          : "bg-canvas"
                                      }`}
                                    >
                                      {/* Expected line */}
                                      <div className="px-3 py-1.5 flex items-start gap-2">
                                        <span className="text-[10px] text-muted select-none w-6 shrink-0 pt-0.5">
                                          D{dl.lineNumber}
                                        </span>
                                        <div className="whitespace-pre-wrap break-all flex-1">
                                          {dl.status === "extra" ? (
                                            <span className="text-muted italic text-[11px]">
                                              {t("(không có dòng này)", "(no line)")}
                                            </span>
                                          ) : dl.status === "changed" &&
                                            dl.expectedParts ? (
                                            <>
                                              <span className="text-primary">
                                                {renderText(dl.expectedParts.prefix)}
                                              </span>
                                              {dl.expectedParts.diff && (
                                                <span className="bg-emerald-500/25 text-emerald-600 dark:text-emerald-300 font-bold rounded px-0.5">
                                                  {renderText(dl.expectedParts.diff)}
                                                </span>
                                              )}
                                              <span className="text-primary">
                                                {renderText(dl.expectedParts.suffix)}
                                              </span>
                                            </>
                                          ) : (
                                            <span
                                              className={
                                                dl.status === "missing"
                                                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-bold rounded px-0.5"
                                                  : "text-emerald-600 dark:text-emerald-400"
                                              }
                                            >
                                              {renderText(dl.expected)}
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Actual line */}
                                      <div className="px-3 py-1.5 flex items-start gap-2">
                                        <span className="text-[10px] text-muted select-none w-6 shrink-0 pt-0.5">
                                          D{dl.lineNumber}
                                        </span>
                                        <div className="whitespace-pre-wrap break-all flex-1">
                                          {dl.status === "missing" ? (
                                            <span className="text-rose-500 italic text-[11px]">
                                              {t("(bị thiếu dòng này)", "(missing line)")}
                                            </span>
                                          ) : dl.status === "changed" &&
                                            dl.actualParts ? (
                                            <>
                                              <span className="text-primary">
                                                {renderText(dl.actualParts.prefix)}
                                              </span>
                                              {dl.actualParts.diff && (
                                                <span className="bg-rose-500/25 text-rose-600 dark:text-rose-300 font-bold rounded px-0.5">
                                                  {renderText(dl.actualParts.diff)}
                                                </span>
                                              )}
                                              <span className="text-primary">
                                                {renderText(dl.actualParts.suffix)}
                                              </span>
                                            </>
                                          ) : (
                                            <span
                                              className={
                                                dl.status === "extra"
                                                  ? "bg-rose-500/20 text-rose-600 dark:text-rose-300 font-bold rounded px-0.5"
                                                  : "text-primary"
                                              }
                                            >
                                              {renderText(dl.actual)}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Mobile Test Case Cards (md:hidden) */}
                        <div className="md:hidden space-y-2.5">
                          {testResults.map((res) => {
                            const diag =
                              !res.passed && !res.stderr
                                ? diagnose(res.expectedOutput, res.actualOutput)
                                : null;
                            const hiddenSafeHint =
                              diag?.type === "EMPTY_OUTPUT"
                                ? t("Chưa in kết quả ra màn hình.", "No output printed.")
                                : diag?.type === "MISSING_LINES"
                                ? t("In thiếu dòng kết quả so với đáp án.", "Missing output lines.")
                                : diag?.type === "EXTRA_LINES"
                                ? t("In thừa dòng kết quả so với đáp án.", "Extra output lines.")
                                : diag?.type === "WHITESPACE_OR_NEWLINE"
                                ? t("Thừa/thiếu dấu cách hoặc xuống dòng.", "Whitespace/newline mismatch.")
                                : diag?.type === "CASE_MISMATCH"
                                ? t("Sai chữ hoa/chữ thường.", "Case mismatch.")
                                : t(
                                    "Sai giá trị hoặc nhánh điều kiện biên (kiểm tra <=, >=, số âm, số 0 hoặc định dạng chữ).",
                                    "Different value/branch (check edge cases, conditions, or wording)."
                                  );

                            return (
                              <div
                                key={res.index}
                                className={`neo-box-sm p-3 bg-surface space-y-2 text-xs ${
                                  res.passed ? "border-emerald-500/40" : "border-rose-500/40"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 font-bold text-primary">
                                    <span>Test #{res.index}</span>
                                    {res.isHidden && (
                                      <span className="px-1.5 py-0.5 bg-subtle border border-grid text-muted text-[10px]">
                                        {t("Ẩn", "Hidden")}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`font-semibold ${
                                        res.passed ? "text-emerald-500" : "text-brand"
                                      }`}
                                    >
                                      {res.passed
                                        ? `✓ ${t("Đúng", "Pass")}`
                                        : `✕ ${t("Chưa đúng", "Fail")}`}
                                    </span>
                                    <span className="text-[11px] text-muted tabular-nums">
                                      {res.durationMs}ms
                                    </span>
                                  </div>
                                </div>

                                {res.stderr ? (
                                  <div className="p-2 bg-danger-soft border border-danger/30 text-danger font-code text-[11px] break-all">
                                    {res.stderr.split("\n").slice(-1)[0]}
                                  </div>
                                ) : res.isHidden ? (
                                  <div className="text-[11px] text-secondary space-y-1">
                                    <div>
                                      {res.passed
                                        ? t("✓ Khớp đáp án test ẩn", "✓ Matched hidden test")
                                        : t("✕ Khác đáp án test ẩn", "✕ Hidden test mismatch")}
                                    </div>
                                    {!res.passed && (
                                      <p className="p-2 bg-amber-500/10 border-l-2 border-amber-500 font-sans text-amber-500">
                                        💡 {hiddenSafeHint}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <div className="space-y-1.5 text-[11px]">
                                    <div className="p-2 bg-subtle border border-grid">
                                      <span className="text-muted block mb-0.5">{t("Input:", "Input:")}</span>
                                      <pre className="text-secondary whitespace-pre-wrap break-all font-code">
                                        {res.input || t("(trống)", "(empty)")}
                                      </pre>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                      <div className="p-2 bg-subtle border border-grid">
                                        <span className="text-muted block mb-0.5">{t("Đáp án đúng:", "Expected:")}</span>
                                        <pre className="text-emerald-500 whitespace-pre-wrap break-all font-code">
                                          {res.expectedOutput}
                                        </pre>
                                      </div>
                                      <div className="p-2 bg-subtle border border-grid">
                                        <span className="text-muted block mb-0.5">{t("Code của bạn:", "Your output:")}</span>
                                        <pre
                                          className={`whitespace-pre-wrap break-all font-code ${
                                            res.passed ? "text-primary" : "text-brand font-semibold"
                                          }`}
                                        >
                                          {res.actualOutput || t("(chưa in gì)", "(no output)")}
                                        </pre>
                                      </div>
                                    </div>
                                    {diag && (
                                      <div className="p-2 bg-amber-500/10 border-l-2 border-amber-500 font-sans">
                                        <div className="font-bold text-amber-400">💡 {diag.titleVi}</div>
                                        <p className="text-secondary text-[10px] mt-0.5">{diag.messageVi}</p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Technical Results Table (Desktop md+) */}
                        <div className="hidden md:block neo-box-sm overflow-hidden divide-y divide-grid">
                          <div className="grid grid-cols-12 bg-subtle px-3 py-2 text-[11px] text-muted">
                            <div className="col-span-2">
                              {t("Bộ test", "Test")}
                            </div>
                            <div className="col-span-2">
                              {t("Kết quả", "Status")}
                            </div>
                            <div className="col-span-3">
                              {t("Dữ liệu vào (input)", "Input")}
                            </div>
                            <div className="col-span-2">
                              {t("Đáp án đúng", "Expected")}
                            </div>
                            <div className="col-span-2">
                              {t("Code của bạn in ra", "Your output")}
                            </div>
                            <div className="col-span-1 text-right">
                              {t("Tốc độ", "Time")}
                            </div>
                          </div>

                          {testResults.map((res) => (
                            <div
                              key={res.index}
                              className="grid grid-cols-12 px-3 py-2.5 items-start gap-2 text-xs bg-surface"
                            >
                              <div className="col-span-2 flex items-center gap-1.5 text-primary">
                                <span>Test #{res.index}</span>
                                {res.isHidden && (
                                  <span className="px-1 py-0.2 bg-subtle border border-grid text-muted text-[10px]">
                                    {t("Ẩn", "Hidden")}
                                  </span>
                                )}
                              </div>

                              <div className="col-span-2">
                                {res.passed ? (
                                  <span className="text-emerald-500 font-semibold">
                                    ✓ {t("Đúng", "Pass")}
                                  </span>
                                ) : (
                                  <span className="text-brand font-semibold">
                                    ✕ {t("Chưa đúng", "Fail")}
                                  </span>
                                )}
                              </div>

                              <div className="col-span-3 text-secondary whitespace-pre-wrap break-all font-mono">
                                {res.isHidden
                                  ? t("[Test ẩn của giáo viên]", "[Hidden Test]")
                                  : res.input || t("(trống)", "(empty)")}
                              </div>

                              <div className="col-span-2 text-emerald-500 whitespace-pre-wrap break-all font-mono">
                                {res.isHidden
                                  ? t("[Đã ẩn]", "[Hidden]")
                                  : res.expectedOutput}
                              </div>

                              <div className="col-span-2 whitespace-pre-wrap break-all">
                                {res.stderr ? (
                                  <span className="text-brand font-mono">
                                    {res.stderr.split("\n").slice(-1)[0]}
                                  </span>
                                ) : res.isHidden ? (
                                  <div>
                                    <span
                                      className={`font-mono ${
                                        res.passed ? "text-emerald-500" : "text-brand font-semibold"
                                      }`}
                                    >
                                      {res.passed
                                        ? t("Khớp đáp án", "Matched")
                                        : t("Khác đáp án", "Mismatch")}
                                    </span>
                                    {!res.passed &&
                                      (() => {
                                        const diag = diagnose(
                                          res.expectedOutput,
                                          res.actualOutput
                                        );
                                        const safeHint =
                                          diag.type === "EMPTY_OUTPUT"
                                            ? t("Chưa in kết quả ra màn hình.", "No output printed.")
                                            : diag.type === "MISSING_LINES"
                                            ? t("In thiếu dòng kết quả so với đáp án.", "Missing output lines.")
                                            : diag.type === "EXTRA_LINES"
                                            ? t("In thừa dòng kết quả so với đáp án.", "Extra output lines.")
                                            : diag.type === "WHITESPACE_OR_NEWLINE"
                                            ? t("Thừa/thiếu dấu cách hoặc xuống dòng.", "Whitespace/newline mismatch.")
                                            : diag.type === "CASE_MISMATCH"
                                            ? t("Sai chữ hoa/chữ thường.", "Case mismatch.")
                                            : t(
                                                "Sai giá trị hoặc nhánh điều kiện biên (kiểm tra <=, >=, số âm, số 0 hoặc định dạng chữ).",
                                                "Different value/branch (check edge cases, conditions, or wording)."
                                              );
                                        return (
                                          <p className="mt-1 text-[10px] font-sans text-amber-500 leading-snug">
                                            💡 {safeHint}
                                          </p>
                                        );
                                      })()}
                                  </div>
                                ) : (
                                  <div>
                                    <span
                                      className={
                                        res.passed
                                          ? "text-primary font-mono"
                                          : "text-brand font-mono font-semibold"
                                      }
                                    >
                                      {res.actualOutput ||
                                        t("(chưa in gì)", "(no output)")}
                                    </span>
                                    {!res.passed &&
                                      (() => {
                                        const diag = diagnose(
                                          res.expectedOutput,
                                          res.actualOutput
                                        );
                                        return (
                                          <div className="mt-1.5 p-1.5 bg-amber-500/10 border-l-2 border-amber-500 font-sans text-[11px] leading-relaxed">
                                            <div className="font-bold text-amber-400">
                                              💡 {diag.titleVi}
                                            </div>
                                            <p className="text-secondary mt-0.5 text-[10px]">
                                              {diag.messageVi}
                                            </p>
                                          </div>
                                        );
                                      })()}
                                  </div>
                                )}
                              </div>

                              <div className="col-span-1 text-right text-emerald-500 font-mono">
                                {res.durationMs}ms
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 3: Step-by-Step Variable Tracer */}
                {activeBottomTab === "TRACER" && (
                  <div className="flex-1 overflow-y-auto p-4 font-mono text-xs bg-terminal flex flex-col">
                    {!isTracing || traceSteps.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-grid bg-subtle">
                        <div className="text-amber-500 text-3xl mb-3">🔍</div>
                        <div className="text-primary font-bold text-sm mb-1">
                          {t(
                            "Chế độ trực quan hóa biến theo từng dòng (variable tracer)",
                            "Step-by-step variable tracer"
                          )}
                        </div>
                        <p className="text-secondary max-w-md text-xs mb-4 leading-relaxed font-sans">
                          {t(
                            "Theo dõi trực tiếp sự biến đổi giá trị của từng biến (i, s, list...) qua mỗi vòng lặp và câu lệnh, giúp hiểu sâu bản chất thuật toán.",
                            "Inspect variable mutations line-by-line through loops and statements to understand the algorithm deeply."
                          )}
                        </p>
                        <button
                          onClick={handleInitiateTrace}
                          disabled={engineState === "initializing" || isTraceLoading}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold transition-colors flex items-center gap-2"
                        >
                          <span>{isTraceLoading ? "◐" : "▶"}</span>
                          <span>
                            {isTraceLoading
                              ? t("Đang nạp bước...", "TRACING...")
                              : t("Bắt đầu chạy từng bước", "Start tracing")}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col gap-3 min-h-0">
                        {/* Tracer Toolbar / Playback Controls */}
                        <div className="p-2.5 bg-subtle border border-grid flex flex-wrap items-center justify-between gap-3 shrink-0">
                          {/* Navigation Buttons */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={handleFirstStep}
                              disabled={currentStepIdx === 0}
                              title={t("Về bước đầu tiên", "First step")}
                              className="px-2 py-1 bg-surface border border-grid hover:border-amber-500 disabled:opacity-30 text-xs"
                            >
                              ⏮
                            </button>
                            <button
                              onClick={handlePrevStep}
                              disabled={currentStepIdx === 0}
                              title={t("Lùi 1 bước", "Previous step")}
                              className="px-2.5 py-1 bg-surface border border-grid hover:border-amber-500 disabled:opacity-30 text-xs font-bold"
                            >
                              ◀ {t("Lùi", "Prev")}
                            </button>
                            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/40 text-amber-500 font-bold text-xs">
                              {t("Bước", "Step")} {currentStepIdx + 1} / {traceSteps.length}
                            </div>
                            <button
                              onClick={handleNextStep}
                              disabled={currentStepIdx === traceSteps.length - 1}
                              title={t("Tiến 1 bước", "Next step")}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-black font-bold disabled:opacity-30 text-xs"
                            >
                              {t("Tiếp", "Next")} ▶
                            </button>
                            <button
                              onClick={handleLastStep}
                              disabled={currentStepIdx === traceSteps.length - 1}
                              title={t("Đến bước cuối cùng", "Last step")}
                              className="px-2 py-1 bg-surface border border-grid hover:border-amber-500 disabled:opacity-30 text-xs"
                            >
                              ⏭
                            </button>
                          </div>

                          {/* Auto-Play Toggle & Speed Control */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (currentStepIdx === traceSteps.length - 1) {
                                  setCurrentStepIdx(0);
                                }
                                setIsAutoPlaying((prev) => !prev);
                              }}
                              className={`px-3 py-1 font-bold text-xs flex items-center gap-1.5 transition-colors ${
                                isAutoPlaying
                                  ? "bg-red-600 text-white animate-pulse"
                                  : "bg-surface border border-grid hover:border-amber-500 text-primary"
                              }`}
                            >
                              <span>{isAutoPlaying ? "⏸" : "⏯"}</span>
                              <span>
                                {isAutoPlaying
                                  ? t("Tạm dừng", "Pause")
                                  : t("Tự động chạy", "Auto play")}
                              </span>
                            </button>

                            <select
                              value={traceSpeedMs}
                              onChange={(e) => setTraceSpeedMs(Number(e.target.value))}
                              className="bg-surface border border-grid px-2 py-1 text-xs text-primary focus:outline-none"
                            >
                              <option value={1500}>0.7x (1.5s)</option>
                              <option value={1000}>1.0x (1.0s)</option>
                              <option value={500}>2.0x (0.5s)</option>
                            </select>

                            <button
                              onClick={handleStopTracing}
                              className="px-2.5 py-1 bg-surface border border-grid hover:border-brand text-muted hover:text-brand transition-colors text-xs"
                            >
                              ✕ {t("Thoát", "Exit")}
                            </button>
                          </div>
                        </div>

                        {/* Active Statement Banner */}
                        {(() => {
                          const currentStep = traceSteps[currentStepIdx];
                          const lines = code.split(/\r?\n/);
                          const activeLineContent =
                            currentStep && currentStep.line <= lines.length
                              ? lines[currentStep.line - 1]
                              : "";
                          return (
                            <div className="px-3 py-2 bg-subtle border-l-4 border-l-amber-500 border border-grid flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 truncate">
                                <span className="px-1.5 py-0.5 bg-amber-500 text-black font-bold text-[10px]">
                                  DÒNG {currentStep?.line}
                                </span>
                                <span className="text-secondary font-mono text-xs">
                                  {activeLineContent.trim() || t("(kết thúc chương trình)", "(program exit)")}
                                </span>
                              </div>
                              <span className="text-muted text-[11px] shrink-0">
                                {currentStep?.event === "return" ? "✓ RETURN" : "▶ EXECUTING"}
                              </span>
                            </div>
                          );
                        })()}

                        {/* Split Inspector: Variable Watcher on Left, Stdout on Right */}
                        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-3 min-h-0">
                          {/* Variables Watcher Table (2 cols) */}
                          <div className="lg:col-span-2 border border-grid bg-surface flex flex-col overflow-hidden">
                            <div className="h-8 px-3 bg-subtle border-b border-grid flex items-center justify-between font-bold text-[11px] text-secondary">
                              <span>📊 Bảng theo dõi giá trị biến</span>
                              <span className="text-muted text-[10px]">
                                {Object.keys(traceSteps[currentStepIdx]?.variables || {}).length} BIẾN
                              </span>
                            </div>

                            <div className="flex-1 overflow-y-auto">
                              {(() => {
                                const currentStep = traceSteps[currentStepIdx];
                                const prevStep = currentStepIdx > 0 ? traceSteps[currentStepIdx - 1] : null;
                                const vars = currentStep?.variables || {};
                                const varEntries = Object.entries(vars);

                                if (varEntries.length === 0) {
                                  return (
                                    <div className="p-6 text-center text-muted">
                                      {t(
                                        "(Chưa có biến nào được gán ở bước này. Bấm [TIẾP ▶] để chạy qua các dòng tiếp theo)",
                                        "(No variables declared yet in this scope. Click [NEXT ▶] to advance)"
                                      )}
                                    </div>
                                  );
                                }

                                return (
                                  <table className="w-full text-left border-collapse">
                                    <thead>
                                      <tr className="border-b border-grid bg-subtle text-[10px] text-muted">
                                        <th className="px-3 py-1.5">Tên biến</th>
                                        <th className="px-3 py-1.5">Kiểu (Type)</th>
                                        <th className="px-3 py-1.5">Giá trị hiện thời (Value)</th>
                                        <th className="px-3 py-1.5 text-right">Trạng thái</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-grid">
                                      {varEntries.map(([vName, vInfo]) => {
                                        const prevVal = prevStep?.variables?.[vName]?.value;
                                        const isChanged = !prevStep || prevVal === undefined || prevVal !== vInfo.value;

                                        return (
                                          <tr
                                            key={vName}
                                            className={`transition-colors ${
                                              isChanged
                                                ? "bg-amber-500/10 font-semibold"
                                                : "hover:bg-subtle"
                                            }`}
                                          >
                                            <td className="px-3 py-2 text-primary font-bold">
                                              {vName}
                                            </td>
                                            <td className="px-3 py-2">
                                              <span
                                                className={`px-1.5 py-0.5 border text-[10px] font-mono ${
                                                  vInfo.type === "int"
                                                    ? "bg-amber-500/20 text-amber-500 border-amber-500/40"
                                                    : vInfo.type === "str"
                                                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                                                    : vInfo.type === "list"
                                                    ? "bg-sky-500/20 text-sky-400 border-sky-500/40"
                                                    : vInfo.type === "float"
                                                    ? "bg-purple-500/20 text-purple-400 border-purple-500/40"
                                                    : vInfo.type === "bool"
                                                    ? "bg-pink-500/20 text-pink-400 border-pink-500/40"
                                                    : "bg-subtle text-secondary border-grid"
                                                }`}
                                              >
                                                {vInfo.type}
                                              </span>
                                            </td>
                                            <td className="px-3 py-2 font-mono text-primary break-all">
                                              {vInfo.value}
                                            </td>
                                            <td className="px-3 py-2 text-right">
                                              {isChanged ? (
                                                <span className="px-1.5 py-0.5 bg-amber-500 text-black font-bold text-[10px] animate-pulse">
                                                  ● MỚI ĐỔI
                                                </span>
                                              ) : (
                                                <span className="text-muted text-[10px]">
                                                  giữ nguyên
                                                </span>
                                              )}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                );
                              })()}
                            </div>
                          </div>

                          {/* Stdout Console Output at this step (1 col) */}
                          <div className="border border-grid bg-surface flex flex-col overflow-hidden">
                            <div className="h-8 px-3 bg-subtle border-b border-grid flex items-center justify-between font-bold text-[11px] text-secondary">
                              <span>🖥️ OUTPUT IN RA TÍNH ĐẾN BƯỚC NÀY</span>
                            </div>
                            <div className="flex-1 p-3 overflow-y-auto font-mono text-xs whitespace-pre-wrap text-emerald-400 bg-black/30">
                              {traceSteps[currentStepIdx]?.stdout ? (
                                traceSteps[currentStepIdx].stdout
                              ) : (
                                <span className="text-muted italic">
                                  {t("(Chưa có lệnh print nào in ra kết quả)", "(No print output produced yet)")}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Panel>
              )}
            </PanelGroup>
          </Panel>
      )}
        </PanelGroup>
        </div>
      </div>

      {/* Student Python Function Reference Modal */}
      <PythonCheatSheetModal
        isOpen={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
        onInsertSnippet={handleInsertSnippetIntoEditor}
      />

      {/* Modal: Input values for Step-by-Step Tracer */}
      {traceInputModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-surface border border-grid-strong p-5 font-mono text-xs">
            <CornerCrosshairs />
            <div className="flex items-center justify-between pb-3 border-b border-grid">
              <div className="flex items-center gap-2 font-bold text-amber-500 text-sm">
                <span>🔍</span>
                <span>DỮ LIỆU ĐẦU VÀO CHO CHẠY TỪNG BƯỚC</span>
              </div>
              <button
                onClick={() => setTraceInputModalOpen(false)}
                className="text-muted hover:text-primary text-base px-1"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 space-y-3 font-sans text-secondary text-xs">
              <p>
                Chương trình của em có sử dụng lệnh{" "}
                <code className="text-brand font-mono font-bold">input()</code>. Hãy
                nhập trước các giá trị đầu vào (mỗi dòng một giá trị):
              </p>

              <textarea
                rows={4}
                value={traceInputValue}
                onChange={(e) => setTraceInputValue(e.target.value)}
                placeholder={"Ví dụ:\n5\n10"}
                className="w-full bg-subtle border border-grid p-2.5 font-mono text-xs text-primary focus:outline-none focus:border-amber-500"
              />

              {publicTestCases[0] && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">Gợi ý từ Test Case 1:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setTraceInputValue(publicTestCases[0].input || "")
                    }
                    className="text-amber-500 hover:underline font-mono"
                  >
                    + Dùng dữ liệu Test 1
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-grid flex items-center justify-end gap-2 font-mono">
              <button
                onClick={() => setTraceInputModalOpen(false)}
                className="px-3 py-1.5 bg-subtle border border-grid hover:text-primary text-secondary text-xs transition-colors"
              >
                HỦY
              </button>
              <button
                onClick={() => {
                  const inputLines = traceInputValue
                    .split(/\r?\n/)
                    .map((s) => s.trimEnd());
                  executeTrace(inputLines);
                }}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-colors"
              >
                ▶ Bắt đầu chạy từng bước
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Exercise Picker Popup */}
      <Modal
        isOpen={exercisePickerOpen}
        onClose={() => setExercisePickerOpen(false)}
        title={t("Chọn bài tập thực hành", "Select Python Exercise")}
        badgeLabel={t(
          `ĐÃ ĐẠT ${completedCount}/${assignments.length} BÀI`,
          `COMPLETED ${completedCount}/${assignments.length}`
        )}
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-3 font-mono text-xs">
          {/* Search + Lesson Filter + Difficulty Tabs */}
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-6 relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                />
                <input
                  type="text"
                  value={exerciseSearch}
                  onChange={(e) => setExerciseSearch(e.target.value)}
                  placeholder={t(
                    "Tìm tên bài hoặc mã bài (VD: 19.6)...",
                    "Search title or ID (e.g. 19.6)..."
                  )}
                  className="w-full h-9 pl-9 pr-3 bg-background border border-grid-strong text-primary text-xs focus:outline-none focus:border-brand"
                />
              </div>
              <div className="sm:col-span-6">
                <select
                  value={lessonFilter}
                  onChange={(e) => setLessonFilter(e.target.value)}
                  className="w-full h-9 px-2.5 bg-background border border-grid-strong text-primary font-mono text-xs focus:outline-none focus:border-brand"
                >
                  <option value="ALL">
                    📚{" "}
                    {t(
                      "Tất cả bài học (Bài 16 → Bài 31)",
                      "All Lessons (Lesson 16 → 31)"
                    )}
                  </option>
                  {PYTHON_CURRICULUM_LESSONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {lang === "vi"
                        ? `${l.code}: ${l.titleVi}`
                        : `${l.code}: ${l.titleEn}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-4 bg-grid gap-[1px] border border-grid-strong text-[11px]">
              {(
                [
                  { id: "ALL", label: t("Tất cả", "All") },
                  { id: "Beginner", label: t("Cơ bản", "Easy") },
                  { id: "Intermediate", label: t("T.Bình", "Medium") },
                  { id: "Advanced", label: t("Nâng cao", "Hard") },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDifficultyFilter(tab.id)}
                  className={`py-2 px-1.5 text-center transition-colors ${
                    difficultyFilter === tab.id
                      ? "bg-primary text-ink-inverse font-semibold"
                      : "bg-subtle text-secondary hover:text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
            <span>
              {t(
                `Hiển thị ${filteredAssignments.length} / ${assignments.length} bài tập`,
                `Showing ${filteredAssignments.length} / ${assignments.length} exercises`
              )}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRefreshAssignments}
                disabled={isRefreshingAssignments}
                title={t(
                  "Tải lại danh sách đề bài mới nhất từ Cloud (1 Read)",
                  "Reload latest assignments from Cloud (1 Read)"
                )}
                className="inline-flex items-center gap-1 text-secondary hover:text-primary font-semibold disabled:opacity-50"
              >
                <RefreshCw
                  size={12}
                  className={isRefreshingAssignments ? "animate-spin" : ""}
                />
                <span>{t("Làm mới đề", "Refresh")}</span>
              </button>
              {(exerciseSearch || lessonFilter !== "ALL" || difficultyFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setExerciseSearch("");
                    setLessonFilter("ALL");
                    setDifficultyFilter("ALL");
                  }}
                  className="text-brand-text hover:underline font-semibold"
                >
                  {t("↺ Xóa bộ lọc", "↺ Clear filters")}
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Exposed-Hairline Exercise List */}
          <div className="max-h-[56vh] overflow-y-auto divide-y divide-grid border border-grid">
            {filteredAssignments.length === 0 ? (
              <div className="p-8 text-center text-muted">
                {t(
                  "Không tìm thấy bài tập nào phù hợp.",
                  "No matching exercises found."
                )}
              </div>
            ) : (
              filteredAssignments.map((rawItem, idx) => {
                const item = localizeAssignment(rawItem, lang);
                const isSelected = selectedAssignment?.id === item.id;
                const sub = userSubmissionsMap[item.id];
                const glyph = item.glyph || GLYPHS[idx % GLYPHS.length];
                const lessonMeta = PYTHON_CURRICULUM_LESSONS.find(
                  (l) => l.id === rawItem.lessonId
                );

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectAssignment(rawItem)}
                    className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3 ${
                      isSelected
                        ? "bg-subtle border-l-2 border-l-brand"
                        : "bg-surface hover:bg-subtle"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-sm mt-0.5 shrink-0 ${
                          isSelected ? "text-brand" : "text-muted"
                        }`}
                      >
                        {glyph}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-semibold text-primary">
                          {item.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1 font-mono text-[10px]">
                          {lessonMeta && (
                            <>
                              <span className="px-1.5 py-0.2 bg-brand/10 border border-brand/30 text-brand-text font-semibold">
                                {lessonMeta.code}
                              </span>
                              <span className="text-muted">•</span>
                            </>
                          )}
                          <span
                            className={
                              item.difficulty === "Beginner"
                                ? "text-success"
                                : item.difficulty === "Intermediate"
                                ? "text-warn"
                                : "text-brand-text"
                            }
                          >
                            {localizeDifficulty(item.difficulty, lang)}
                          </span>
                          <span className="text-muted">•</span>
                          <span className="text-muted">
                            {item.testCases.length} {t("Test chấm", "Tests")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="font-mono text-[10px] shrink-0 mt-0.5">
                      {sub?.status === "passed" ? (
                        <span className="px-1.5 py-0.5 bg-success-soft text-success border border-success/40 font-semibold">
                          ✓ {t("Đạt", "Passed")}
                        </span>
                      ) : sub?.status === "failed" ? (
                        <span className="px-1.5 py-0.5 bg-brand-soft text-brand-text border border-brand/40">
                          ✕ {t("Chưa đạt", "Failed")}
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 bg-subtle text-muted border border-grid">
                          ○ {t("Mới", "Todo")}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
