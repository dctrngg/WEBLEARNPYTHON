import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { useToast } from "../ui/Primitives";
import { PYTHON_CURRICULUM_LESSONS } from "../../services/curriculumData";
import {
  BASE_QUIZZES,
  getCorrectAnswerDisplay,
  getQuizQuestionType,
  QuizQuestion,
  QuizQuestionType,
} from "../../services/quizService";
import {
  deleteOrHideQuizQuestion,
  getCachedQuizOverrides,
  loadQuizOverrides,
  QuizOverridesBundle,
  resetBuiltInQuizOverride,
  upsertQuizQuestionOverride,
} from "../../services/quizOverridesService";

type TypeFilter = "all" | QuizQuestionType;

const TYPE_LABELS: Record<QuizQuestionType, { vi: string; en: string; chip: string }> = {
  mcq: { vi: "Trắc nghiệm", en: "MCQ", chip: "chip-brand" },
  true_false: { vi: "Đúng / Sai", en: "True / False", chip: "chip-neutral" },
  fill_blank: { vi: "Điền chỗ trống", en: "Fill blank", chip: "chip-warn" },
  predict_output: { vi: "Đoán kết quả", en: "Predict output", chip: "chip-success" },
};

function getLessonNumFromId(lessonId: string): number {
  const m = lessonId.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 16;
}

interface EditorFormState {
  id: string;
  isCustom: boolean;
  isNew: boolean;
  lessonId: string;
  type: QuizQuestionType;
  question: string;
  codeSnippet: string;
  options: [string, string, string, string];
  correctIndex: number;
  correctBool: boolean;
  acceptedAnswersText: string;
  placeholder: string;
  expectedOutput: string;
  multiline: boolean;
  hint: string;
  explanation: string;
}

export const QuizManagerTab: React.FC = () => {
  const { t } = useLanguage();
  const { pushToast } = useToast();

  const [bundle, setBundle] = useState<QuizOverridesBundle>(() =>
    getCachedQuizOverrides()
  );
  const [syncing, setSyncing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Filters
  const [lessonFilter, setLessonFilter] = useState<string>("bai_16");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [searchText, setSearchText] = useState<string>("");
  const [onlyModified, setOnlyModified] = useState<boolean>(false);

  // Editor modal state
  const [editorForm, setEditorForm] = useState<EditorFormState | null>(null);

  useEffect(() => {
    let active = true;
    loadQuizOverrides(true).then((loaded) => {
      if (active) setBundle(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRefreshCloud = async () => {
    setSyncing(true);
    const loaded = await loadQuizOverrides(true);
    setBundle(loaded);
    setSyncing(false);
    pushToast(
      t("Đã đồng bộ ngân hàng câu hỏi từ Cloud (1 read).", "Synced quizzes from Cloud (1 read)."),
      "success"
    );
  };

  // Build unified list (including hidden built-in questions so admin can unhide them!)
  const combinedItems = useMemo(() => {
    const hiddenSet = new Set(bundle.deletedIds || []);
    const overrides = bundle.overrides || {};

    const customEntries = (bundle.custom || []).map((q) => ({
      question: q,
      isCustom: true,
      isOverridden: false,
      isHidden: hiddenSet.has(q.id),
    }));

    const builtInEntries = BASE_QUIZZES.map((baseQ) => {
      const ov = overrides[baseQ.id];
      return {
        question: ov ? { ...baseQ, ...ov } : baseQ,
        isCustom: false,
        isOverridden: Boolean(ov),
        isHidden: hiddenSet.has(baseQ.id),
      };
    });

    return [...customEntries, ...builtInEntries];
  }, [bundle]);

  const filteredItems = useMemo(() => {
    const kw = searchText.trim().toLowerCase();
    return combinedItems.filter(({ question, isCustom, isOverridden, isHidden }) => {
      if (lessonFilter !== "ALL" && question.lessonId !== lessonFilter) return false;
      if (typeFilter !== "all" && getQuizQuestionType(question) !== typeFilter)
        return false;
      if (onlyModified && !isCustom && !isOverridden && !isHidden) return false;
      if (kw) {
        const hay = `${question.id} ${question.question} ${question.explanation || ""} ${question.codeSnippet || ""}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [combinedItems, lessonFilter, typeFilter, searchText, onlyModified]);

  const openEditModal = (q: QuizQuestion, isCustom: boolean) => {
    const qType = getQuizQuestionType(q);
    const opts = q.options || ["", "", "", ""];
    setEditorForm({
      id: q.id,
      isCustom,
      isNew: false,
      lessonId: q.lessonId,
      type: qType,
      question: q.question || "",
      codeSnippet: q.codeSnippet || "",
      options: [
        opts[0] || "",
        opts[1] || "",
        opts[2] || "",
        opts[3] || "",
      ],
      correctIndex: q.correctIndex ?? 0,
      correctBool: q.correctBool ?? true,
      acceptedAnswersText: (q.acceptedAnswers || []).join("\n"),
      placeholder: q.placeholder || "",
      expectedOutput: q.expectedOutput || "",
      multiline: Boolean(q.multiline),
      hint: q.hint || "",
      explanation: q.explanation || "",
    });
  };

  const openNewModal = () => {
    const defaultLesson =
      lessonFilter !== "ALL" ? lessonFilter : PYTHON_CURRICULUM_LESSONS[0].id;
    const defaultType: QuizQuestionType =
      typeFilter !== "all" ? typeFilter : "mcq";
    setEditorForm({
      id: `custom_quiz_${Date.now().toString(36)}`,
      isCustom: true,
      isNew: true,
      lessonId: defaultLesson,
      type: defaultType,
      question: "",
      codeSnippet: "",
      options: ["", "", "", ""],
      correctIndex: 0,
      correctBool: true,
      acceptedAnswersText: "",
      placeholder: "",
      expectedOutput: "",
      multiline: false,
      hint: "",
      explanation: "",
    });
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorForm || saving) return;

    if (!editorForm.question.trim()) {
      pushToast(t("Vui lòng nhập nội dung câu hỏi.", "Please enter the question."), "warn");
      return;
    }

    const nextQuestion: QuizQuestion = {
      id: editorForm.id,
      lessonId: editorForm.lessonId,
      lessonNum: getLessonNumFromId(editorForm.lessonId),
      type: editorForm.type,
      question: editorForm.question.trim(),
      codeSnippet: editorForm.codeSnippet.trim()
        ? editorForm.codeSnippet.replace(/\r\n/g, "\n")
        : undefined,
      hint: editorForm.hint.trim() || undefined,
      explanation: editorForm.explanation.trim() || undefined,
    };

    if (editorForm.type === "mcq") {
      if (editorForm.options.some((o) => !o.trim())) {
        pushToast(
          t("Vui lòng nhập đủ cả 4 phương án A, B, C, D.", "Please fill all 4 options."),
          "warn"
        );
        return;
      }
      nextQuestion.options = editorForm.options.map((o) => o.trim());
      nextQuestion.correctIndex = editorForm.correctIndex;
    } else if (editorForm.type === "true_false") {
      nextQuestion.correctBool = editorForm.correctBool;
    } else if (editorForm.type === "fill_blank") {
      const answers = editorForm.acceptedAnswersText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (answers.length === 0) {
        pushToast(
          t("Vui lòng nhập ít nhất 1 đáp án chấp nhận.", "Please enter at least 1 accepted answer."),
          "warn"
        );
        return;
      }
      nextQuestion.acceptedAnswers = answers;
      nextQuestion.placeholder = editorForm.placeholder.trim() || undefined;
    } else if (editorForm.type === "predict_output") {
      if (!editorForm.expectedOutput.trim()) {
        pushToast(
          t("Vui lòng nhập kết quả đầu ra mong đợi.", "Please enter the expected output."),
          "warn"
        );
        return;
      }
      nextQuestion.expectedOutput = editorForm.expectedOutput.replace(/\r\n/g, "\n");
      nextQuestion.multiline =
        editorForm.multiline || nextQuestion.expectedOutput.includes("\n");
    }

    setSaving(true);
    const res = await upsertQuizQuestionOverride(
      nextQuestion,
      editorForm.isCustom
    );
    setBundle(res.bundle);
    setSaving(false);
    setEditorForm(null);

    pushToast(
      res.cloudSaved
        ? t("✓ Đã lưu đáp án lên Cloud (1 write).", "✓ Saved to Cloud (1 write).")
        : t("⚠ Đã lưu cục bộ (chưa đồng bộ được Cloud).", "⚠ Saved locally (Cloud failed)."),
      res.cloudSaved ? "success" : "warn"
    );
  };

  const handleResetBuiltIn = async (qId: string) => {
    setSaving(true);
    const res = await resetBuiltInQuizOverride(qId);
    setBundle(res.bundle);
    setSaving(false);
    pushToast(
      t("↺ Đã khôi phục câu hỏi về đáp án mặc định ban đầu.", "↺ Restored original question."),
      "info"
    );
  };

  const handleToggleHideOrDelete = async (
    qId: string,
    isCustom: boolean,
    isHidden: boolean
  ) => {
    if (isCustom) {
      if (
        !window.confirm(
          t("Xóa vĩnh viễn câu hỏi tự tạo này?", "Permanently delete this custom question?")
        )
      ) {
        return;
      }
      setSaving(true);
      const res = await deleteOrHideQuizQuestion(qId, true);
      setBundle(res.bundle);
      setSaving(false);
      pushToast(t("Đã xóa câu hỏi tự tạo.", "Deleted custom question."), "info");
      return;
    }

    setSaving(true);
    const res = isHidden
      ? await resetBuiltInQuizOverride(qId)
      : await deleteOrHideQuizQuestion(qId, false);
    setBundle(res.bundle);
    setSaving(false);
    pushToast(
      isHidden
        ? t("Đã hiện lại câu hỏi cho học sinh.", "Question unhidden.")
        : t("Đã ẩn câu hỏi này khỏi trang học sinh.", "Question hidden from students."),
      "info"
    );
  };

  const overriddenCount = Object.keys(bundle.overrides || {}).length;
  const customCount = (bundle.custom || []).length;
  const hiddenCount = (bundle.deletedIds || []).length;

  return (
    <div className="space-y-4">
      {/* Header & Filters */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-primary">
              {t("Quản lý Câu hỏi Ôn tập & Đáp án (4 dạng)", "Quiz & Answer Manager (4 formats)")}
            </h2>
            <p className="text-xs text-secondary mt-0.5">
              {t(
                `Tổng ${combinedItems.length - hiddenCount} câu đang hiển thị • Đã sửa: ${overriddenCount} • Tự thêm: ${customCount} • Đã ẩn: ${hiddenCount}. Lưu gộp 1 document duy nhất (1 write/lần lưu).`,
                `Active: ${combinedItems.length - hiddenCount} • Edited: ${overriddenCount} • Custom: ${customCount} • Hidden: ${hiddenCount}. Bundled in 1 Firestore doc.`
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefreshCloud}
              disabled={syncing}
              className="btn btn-secondary btn-sm"
            >
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
              <span>{t("Đồng bộ Cloud", "Sync Cloud")}</span>
            </button>
            <button
              type="button"
              onClick={openNewModal}
              className="btn btn-primary btn-sm"
            >
              <Plus size={15} />
              <span>{t("Thêm câu hỏi mới", "Add question")}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-grid">
          <div className="md:col-span-4">
            <select
              value={lessonFilter}
              onChange={(e) => setLessonFilter(e.target.value)}
              className="input w-full text-sm"
            >
              <option value="ALL">
                📚 {t("Tất cả chuyên đề (Bài 16 → 31)", "All lessons (16 → 31)")}
              </option>
              {PYTHON_CURRICULUM_LESSONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code}: {l.titleVi}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
              className="input w-full text-sm"
            >
              <option value="all">{t("Tất cả 4 dạng câu hỏi", "All 4 formats")}</option>
              <option value="mcq">{t("Trắc nghiệm (A/B/C/D)", "Multiple Choice")}</option>
              <option value="true_false">{t("Đúng / Sai", "True / False")}</option>
              <option value="fill_blank">{t("Điền chỗ trống", "Fill in the Blank")}</option>
              <option value="predict_output">{t("Đọc code đoán kết quả", "Predict Output")}</option>
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t("Tìm nội dung hoặc mã câu...", "Search question or ID...")}
              className="input w-full pl-9 text-sm"
            />
          </div>

          <div className="md:col-span-2 flex items-center">
            <label className="flex items-center gap-2 text-xs font-semibold text-secondary cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyModified}
                onChange={(e) => setOnlyModified(e.target.checked)}
                className="rounded border-grid"
              />
              <span>{t("Chỉ câu đã sửa", "Edited only")}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Question Cards List */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <div className="card p-8 text-center text-sm text-muted">
            {t("Không tìm thấy câu hỏi nào phù hợp bộ lọc.", "No matching questions found.")}
          </div>
        ) : (
          filteredItems.map(({ question: q, isCustom, isOverridden, isHidden }) => {
            const qType = getQuizQuestionType(q);
            const meta = TYPE_LABELS[qType];
            const lessonMeta = PYTHON_CURRICULUM_LESSONS.find(
              (l) => l.id === q.lessonId
            );

            return (
              <div
                key={q.id}
                className={`card p-4 transition-colors ${
                  isHidden ? "opacity-60 border-dashed" : ""
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {lessonMeta && (
                        <span className="chip chip-neutral text-[11px]">
                          {lessonMeta.code}
                        </span>
                      )}
                      <span className={`chip ${meta.chip} text-[11px]`}>
                        {t(meta.vi, meta.en)}
                      </span>
                      <span className="text-[11px] font-code text-muted">
                        #{q.id}
                      </span>
                      {isCustom && (
                        <span className="chip chip-brand text-[10px]">
                          ★ {t("Tự thêm", "Custom")}
                        </span>
                      )}
                      {isOverridden && (
                        <span className="chip chip-warn text-[10px]">
                          ✎ {t("Đã sửa", "Edited")}
                        </span>
                      )}
                      {isHidden && (
                        <span className="chip chip-danger text-[10px]">
                          {t("Đang ẩn", "Hidden")}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-primary whitespace-pre-line">
                      {q.question}
                    </p>

                    {q.codeSnippet && (
                      <pre className="p-2.5 bg-terminal border border-grid rounded-[8px] text-xs font-code text-primary overflow-x-auto">
                        {q.codeSnippet}
                      </pre>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 size={13} />
                        <span>{t("Đáp án:", "Answer:")}</span>
                        <span className="font-code bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          {getCorrectAnswerDisplay(q)}
                        </span>
                      </span>
                      {q.explanation && (
                        <span className="text-secondary truncate max-w-xl">
                          • 💡 {q.explanation}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => openEditModal(q, isCustom)}
                      className="btn btn-secondary btn-sm"
                    >
                      <Edit3 size={14} />
                      <span>{t("Sửa đáp án", "Edit")}</span>
                    </button>

                    {isOverridden && !isCustom && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleResetBuiltIn(q.id)}
                        title={t("Khôi phục đáp án gốc", "Restore original")}
                        className="btn btn-ghost btn-sm btn-icon"
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        handleToggleHideOrDelete(q.id, isCustom, isHidden)
                      }
                      title={
                        isCustom
                          ? t("Xóa câu hỏi", "Delete")
                          : isHidden
                          ? t("Hiện lại câu hỏi", "Unhide")
                          : t("Ẩn câu hỏi khỏi học sinh", "Hide")
                      }
                      className="btn btn-ghost btn-sm btn-icon hover:!text-danger"
                    >
                      {isCustom ? (
                        <Trash2 size={14} />
                      ) : isHidden ? (
                        <Eye size={14} />
                      ) : (
                        <EyeOff size={14} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Edit / Create Quiz Question Modal */}
      {editorForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface border border-grid-strong rounded-[14px] shadow-2xl">
            <div className="sticky top-0 z-10 px-5 py-3.5 bg-subtle border-b border-grid flex items-center justify-between">
              <h3 className="text-base font-bold text-primary">
                {editorForm.isNew
                  ? t("Thêm câu hỏi ôn tập mới", "Add new quiz question")
                  : t(`Chỉnh sửa câu hỏi (#${editorForm.id})`, `Edit question (#${editorForm.id})`)}
              </h3>
              <button
                type="button"
                onClick={() => setEditorForm(null)}
                className="btn btn-ghost btn-sm btn-icon"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEditor} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-secondary mb-1">
                    {t("Thuộc chuyên đề", "Lesson")}
                  </label>
                  <select
                    value={editorForm.lessonId}
                    onChange={(e) =>
                      setEditorForm({ ...editorForm, lessonId: e.target.value })
                    }
                    className="input w-full text-sm"
                  >
                    {PYTHON_CURRICULUM_LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.code}: {l.titleVi}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-secondary mb-1">
                    {t("Dạng câu hỏi", "Question type")}
                  </label>
                  <select
                    value={editorForm.type}
                    onChange={(e) =>
                      setEditorForm({
                        ...editorForm,
                        type: e.target.value as QuizQuestionType,
                      })
                    }
                    className="input w-full text-sm"
                  >
                    <option value="mcq">{t("Trắc nghiệm 4 lựa chọn", "Multiple Choice")}</option>
                    <option value="true_false">{t("Đúng / Sai", "True / False")}</option>
                    <option value="fill_blank">{t("Điền vào chỗ trống", "Fill in the Blank")}</option>
                    <option value="predict_output">{t("Đọc code đoán kết quả", "Predict Output")}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-secondary mb-1">
                  {t("Nội dung câu hỏi", "Question text")}
                </label>
                <textarea
                  rows={3}
                  required
                  value={editorForm.question}
                  onChange={(e) =>
                    setEditorForm({ ...editorForm, question: e.target.value })
                  }
                  className="input w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-secondary mb-1">
                  {t(
                    "Đoạn code Python minh họa (tùy chọn — dùng ___ cho chỗ trống)",
                    "Optional Python snippet (use ___ for blank)"
                  )}
                </label>
                <textarea
                  rows={4}
                  value={editorForm.codeSnippet}
                  onChange={(e) =>
                    setEditorForm({ ...editorForm, codeSnippet: e.target.value })
                  }
                  placeholder={"VD:\nfor i in ___:\n    print(i)"}
                  className="input w-full font-code text-xs"
                />
              </div>

              {/* Format-specific Answer Editor */}
              {editorForm.type === "mcq" && (
                <div className="space-y-2.5 p-3.5 bg-subtle/60 border border-grid rounded-[10px]">
                  <div className="text-xs font-bold text-primary">
                    {t(
                      "4 Phương án trả lời (tích chọn đáp án đúng):",
                      "4 Options (select the correct one):"
                    )}
                  </div>
                  {([0, 1, 2, 3] as const).map((idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isPicked = editorForm.correctIndex === idx;
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="mcq-correct"
                          checked={isPicked}
                          onChange={() =>
                            setEditorForm({ ...editorForm, correctIndex: idx })
                          }
                          className="w-4 h-4 accent-emerald-600 cursor-pointer"
                          title={t("Chọn làm đáp án đúng", "Mark as correct")}
                        />
                        <span
                          className={`font-bold text-xs w-6 ${
                            isPicked ? "text-emerald-500" : "text-secondary"
                          }`}
                        >
                          {letter}.
                        </span>
                        <input
                          type="text"
                          required
                          value={editorForm.options[idx]}
                          onChange={(e) => {
                            const nextOpts: [string, string, string, string] = [
                              ...editorForm.options,
                            ];
                            nextOpts[idx] = e.target.value;
                            setEditorForm({ ...editorForm, options: nextOpts });
                          }}
                          className={`input flex-1 text-sm ${
                            isPicked ? "!border-emerald-500" : ""
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {editorForm.type === "true_false" && (
                <div className="p-3.5 bg-subtle/60 border border-grid rounded-[10px] space-y-2">
                  <div className="text-xs font-bold text-primary">
                    {t("Chọn đáp án đúng:", "Select correct answer:")}
                  </div>
                  <div className="flex items-center gap-3">
                    {([true, false] as const).map((val) => (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() =>
                          setEditorForm({ ...editorForm, correctBool: val })
                        }
                        className={`px-4 py-2 border text-sm font-bold transition-colors ${
                          editorForm.correctBool === val
                            ? "bg-emerald-500 text-white border-emerald-500"
                            : "bg-surface text-secondary border-grid"
                        }`}
                      >
                        {val ? "✓ ĐÚNG (True)" : "✕ SAI (False)"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {editorForm.type === "fill_blank" && (
                <div className="p-3.5 bg-subtle/60 border border-grid rounded-[10px] space-y-2.5">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      {t(
                        "Các đáp án được chấp nhận (mỗi dòng 1 đáp án):",
                        "Accepted answers (one per line):"
                      )}
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editorForm.acceptedAnswersText}
                      onChange={(e) =>
                        setEditorForm({
                          ...editorForm,
                          acceptedAnswersText: e.target.value,
                        })
                      }
                      placeholder={"VD:\ns += i\ns = s + i"}
                      className="input w-full font-code text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1">
                      {t("Gợi ý ngắn (tùy chọn)", "Optional hint")}
                    </label>
                    <input
                      type="text"
                      value={editorForm.hint}
                      onChange={(e) =>
                        setEditorForm({ ...editorForm, hint: e.target.value })
                      }
                      className="input w-full text-sm"
                    />
                  </div>
                </div>
              )}

              {editorForm.type === "predict_output" && (
                <div className="p-3.5 bg-subtle/60 border border-grid rounded-[10px] space-y-2.5">
                  <div>
                    <label className="block text-xs font-bold text-primary mb-1">
                      {t("Kết quả màn hình in ra (Expected Output):", "Expected stdout:")}
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editorForm.expectedOutput}
                      onChange={(e) =>
                        setEditorForm({
                          ...editorForm,
                          expectedOutput: e.target.value,
                        })
                      }
                      className="input w-full font-code text-xs"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editorForm.multiline}
                      onChange={(e) =>
                        setEditorForm({
                          ...editorForm,
                          multiline: e.target.checked,
                        })
                      }
                    />
                    <span>
                      {t("Cho phép học sinh nhập nhiều dòng", "Multiline output input")}
                    </span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-secondary mb-1">
                  {t("Giải thích đáp án (hiện ngay sau khi học sinh chọn)", "Explanation")}
                </label>
                <textarea
                  rows={2}
                  value={editorForm.explanation}
                  onChange={(e) =>
                    setEditorForm({ ...editorForm, explanation: e.target.value })
                  }
                  className="input w-full text-sm"
                />
              </div>

              <div className="pt-3 border-t border-grid flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorForm(null)}
                  className="btn btn-secondary btn-sm"
                >
                  {t("Hủy", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary btn-sm"
                >
                  <Save size={14} />
                  <span>
                    {saving
                      ? t("Đang lưu...", "Saving...")
                      : t("Lưu thay đổi lên Cloud", "Save to Cloud")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
