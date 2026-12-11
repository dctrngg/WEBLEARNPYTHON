import React, { useEffect, useState } from "react";
import {
  getCorrectAnswerDisplay,
  getQuizzesByLessonId,
  getQuizQuestionType,
  isQuizAnswerCorrect,
  QuizAnswerValue,
  QuizQuestion,
  QuizQuestionType,
} from "../../services/quizService";
import { generateLessonPracticeSet } from "../../services/quizGenerator";
import { useLanguage } from "../../contexts/LanguageContext";
import { useAuth } from "../../contexts/AuthContext";
import {
  clearLessonQuizAnswers,
  getQuizUserKey,
  loadLessonQuizAnswers,
  saveLessonQuizAnswers,
} from "../../services/quizProgressStorage";
import {
  loadQuizOverrides,
  QUIZ_OVERRIDES_EVENT,
} from "../../services/quizOverridesService";

interface QuizSectionProps {
  lessonId: string;
  lessonCode: string;
}

type QuizTypeFilter = "all" | QuizQuestionType;

const TYPE_BADGE_META: Record<
  QuizQuestionType,
  { labelVi: string; labelEn: string; className: string }
> = {
  mcq: {
    labelVi: "Trắc nghiệm",
    labelEn: "MCQ",
    className: "bg-brand/10 border-brand/40 text-brand",
  },
  true_false: {
    labelVi: "Đúng / Sai",
    labelEn: "True / False",
    className: "bg-sky-500/10 border-sky-500/40 text-sky-500",
  },
  fill_blank: {
    labelVi: "Điền chỗ trống",
    labelEn: "Fill blank",
    className: "bg-amber-500/10 border-amber-500/40 text-amber-500",
  },
  predict_output: {
    labelVi: "Đoán kết quả code",
    labelEn: "Predict output",
    className: "bg-purple-500/10 border-purple-500/40 text-purple-500",
  },
};

export const QuizSection: React.FC<QuizSectionProps> = ({
  lessonId,
  lessonCode,
}) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const userKey = getQuizUserKey(user?.uid);
  const [overridesTick, setOverridesTick] = useState(0);
  void overridesTick;
  const staticQuestions: QuizQuestion[] = getQuizzesByLessonId(lessonId);

  useEffect(() => {
    loadQuizOverrides();
    const onOverridesUpdated = () => setOverridesTick((v) => v + 1);
    window.addEventListener(QUIZ_OVERRIDES_EVENT, onOverridesUpdated);
    return () =>
      window.removeEventListener(QUIZ_OVERRIDES_EVENT, onOverridesUpdated);
  }, []);

  // Dynamically generated practice questions for current session (0 Firebase cost)
  const [generatedQuestions, setGeneratedQuestions] = useState<QuizQuestion[]>([]);
  const [genBatchCount, setGenBatchCount] = useState<number>(0);

  // Student answer state: questionId -> answer (number | boolean | string)
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, QuizAnswerValue>
  >(() => loadLessonQuizAnswers(userKey, lessonId));

  // Unsubmitted text drafts for fill_blank and predict_output
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [activeTypeFilter, setActiveTypeFilter] =
    useState<QuizTypeFilter>("all");
  const [reviewWrongIds, setReviewWrongIds] = useState<string[] | null>(null);

  // Reload saved progress & clear ephemeral state when lessonId or user changes
  useEffect(() => {
    setSelectedAnswers(loadLessonQuizAnswers(userKey, lessonId));
    setDraftInputs({});
    setGeneratedQuestions([]);
    setGenBatchCount(0);
    setActiveTypeFilter("all");
    setReviewWrongIds(null);
  }, [lessonId, userKey]);

  const allQuestions: QuizQuestion[] = [
    ...generatedQuestions,
    ...staticQuestions,
  ];

  if (staticQuestions.length === 0) {
    return (
      <div className="p-6 bg-surface border border-grid font-mono text-xs text-muted text-center">
        {t(
          "Chuyên đề này đang cập nhật ngân hàng câu hỏi ôn tập.",
          "Quizzes are being updated for this lesson module."
        )}
      </div>
    );
  }

  const persistStaticAnswers = (nextMap: Record<string, QuizAnswerValue>) => {
    const staticOnly: Record<string, QuizAnswerValue> = {};
    for (const q of staticQuestions) {
      if (nextMap[q.id] !== undefined) {
        staticOnly[q.id] = nextMap[q.id];
      }
    }
    saveLessonQuizAnswers(userKey, lessonId, staticOnly);
  };

  const commitAnswer = (qId: string, value: QuizAnswerValue) => {
    if (selectedAnswers[qId] !== undefined) return;
    setSelectedAnswers((prev) => {
      const next = { ...prev, [qId]: value };
      persistStaticAnswers(next);
      return next;
    });
  };

  const handleSubmitTextAnswer = (q: QuizQuestion) => {
    const raw = draftInputs[q.id] ?? "";
    if (!raw.trim()) return;
    commitAnswer(q.id, raw);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setDraftInputs({});
    setReviewWrongIds(null);
    clearLessonQuizAnswers(userKey, lessonId);
  };

  const handleGenerateMore = () => {
    const nextBatch = genBatchCount + 1;
    const fresh = generateLessonPracticeSet(lessonId, nextBatch);
    setGenBatchCount(nextBatch);
    setGeneratedQuestions((prev) => [...fresh, ...prev]);
    setReviewWrongIds(null);
    setActiveTypeFilter("all");
  };

  const handleClearGenerated = () => {
    const genIds = new Set(generatedQuestions.map((g) => g.id));
    setGeneratedQuestions([]);
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      genIds.forEach((id) => delete next[id]);
      return next;
    });
  };

  // Counts by type
  const countByType: Record<QuizQuestionType, number> = {
    mcq: 0,
    true_false: 0,
    fill_blank: 0,
    predict_output: 0,
  };
  allQuestions.forEach((q) => {
    countByType[getQuizQuestionType(q)] += 1;
  });

  // Stats across all questions currently in view (static + generated)
  const unansweredQuestions = allQuestions.filter(
    (q) => selectedAnswers[q.id] === undefined
  );
  const totalAnswered = allQuestions.length - unansweredQuestions.length;
  const isAllAnswered =
    allQuestions.length > 0 && unansweredQuestions.length === 0;

  const correctCount = allQuestions.filter((q) =>
    isQuizAnswerCorrect(q, selectedAnswers[q.id])
  ).length;
  const wrongQuestions = allQuestions.filter(
    (q) =>
      selectedAnswers[q.id] !== undefined &&
      !isQuizAnswerCorrect(q, selectedAnswers[q.id])
  );
  const wrongCount = wrongQuestions.length;

  const score10 =
    allQuestions.length > 0
      ? ((correctCount / allQuestions.length) * 10).toFixed(1)
      : "0";
  const progressPercent = Math.round(
    (totalAnswered / allQuestions.length) * 100
  );

  const handleStartReviewWrong = () => {
    if (wrongQuestions.length === 0) return;
    const ids = wrongQuestions.map((q) => q.id);
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        delete next[id];
      });
      persistStaticAnswers(next);
      return next;
    });
    setDraftInputs((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        delete next[id];
      });
      return next;
    });
    setActiveTypeFilter("all");
    setReviewWrongIds(ids);
  };

  const handleExitReviewMode = () => {
    setReviewWrongIds(null);
  };

  const isReviewMode = reviewWrongIds !== null && reviewWrongIds.length > 0;
  const displayedQuestions = isReviewMode
    ? allQuestions.filter((q) => reviewWrongIds.includes(q.id))
    : activeTypeFilter === "all"
    ? allQuestions
    : allQuestions.filter((q) => getQuizQuestionType(q) === activeTypeFilter);

  const reviewRemainingCount = isReviewMode
    ? displayedQuestions.filter((q) => selectedAnswers[q.id] === undefined)
        .length
    : 0;
  const reviewCorrectCount = isReviewMode
    ? displayedQuestions.filter((q) =>
        isQuizAnswerCorrect(q, selectedAnswers[q.id])
      ).length
    : 0;

  const scrollToQuestion = (idx: number) => {
    const el = document.getElementById(`quiz-question-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  /** Renders a Python code snippet with line numbers and highlights ___ blanks */
  const renderCodeSnippet = (snippet: string, isFillBlank: boolean) => {
    const lines = snippet.split("\n");
    return (
      <div className="bg-terminal border border-grid rounded-[8px] overflow-x-auto p-3 font-code text-xs sm:text-sm leading-relaxed">
        {lines.map((line, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className="text-muted select-none w-5 text-right shrink-0 text-[11px] pt-0.5">
              {i + 1}
            </span>
            <pre className="text-primary whitespace-pre flex-1">
              {isFillBlank && line.includes("___")
                ? line.split("___").map((part, pIdx, arr) => (
                    <React.Fragment key={pIdx}>
                      {part}
                      {pIdx < arr.length - 1 && (
                        <span className="inline-block px-2 py-0.2 mx-0.5 bg-amber-500/20 border border-amber-500 text-amber-500 font-bold rounded">
                          ___
                        </span>
                      )}
                    </React.Fragment>
                  ))
                : line}
            </pre>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="border border-grid bg-surface">
      {/* Header bar */}
      <div className="p-4 sm:p-5 bg-subtle border-b border-grid flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 bg-brand text-white font-mono text-xs sm:text-sm font-bold">
            ÔN TẬP 4 DẠNG
          </span>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-primary font-mono">
              {t(
                `ÔN TẬP TƯƠNG TÁC — ${lessonCode.toUpperCase()}`,
                `INTERACTIVE REVIEW — ${lessonCode.toUpperCase()}`
              )}
            </h3>
            <p className="text-xs text-secondary font-mono mt-0.5">
              {t(
                `Trắc nghiệm, Đúng/Sai, Điền chỗ trống & Đọc code đoán kết quả (${allQuestions.length} câu).`,
                `MCQ, True/False, Fill-in-the-blank & Predict Output (${allQuestions.length} questions).`
              )}
            </p>
          </div>
        </div>

        {/* Live Progress & Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-canvas border border-grid text-xs">
            <span className="text-secondary font-semibold">
              {t("Tiến độ:", "Progress:")}
            </span>
            <strong className={isAllAnswered ? "text-success" : "text-brand"}>
              {totalAnswered}/{allQuestions.length}
            </strong>
            {totalAnswered > 0 && (
              <>
                <span className="text-grid-strong">|</span>
                <span className="text-emerald-500 font-bold">
                  ✓ {correctCount}
                </span>
                {wrongCount > 0 && (
                  <span className="text-rose-500 font-bold">
                    ✕ {wrongCount}
                  </span>
                )}
              </>
            )}
            <div className="w-16 h-2 bg-subtle border border-grid overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  isAllAnswered ? "bg-success" : "bg-brand"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {isReviewMode ? (
            <button
              type="button"
              onClick={handleExitReviewMode}
              className="neo-btn px-3.5 py-1.5 bg-brand/10 border-brand/40 text-brand hover:bg-brand hover:text-white font-semibold transition-colors"
            >
              ← {t("Xem tất cả câu hỏi", "Show all questions")}
            </button>
          ) : (
            wrongCount > 0 && (
              <button
                type="button"
                onClick={handleStartReviewWrong}
                className="neo-btn px-3.5 py-1.5 bg-rose-500/10 border-rose-500/40 text-rose-500 hover:bg-rose-500 hover:text-white font-semibold transition-colors"
                title={t(
                  "Làm lại riêng những câu em vừa trả lời sai",
                  "Retry only the questions you answered incorrectly"
                )}
              >
                🎯 {t(`Ôn lại ${wrongCount} câu sai`, `Review ${wrongCount} wrong`)}
              </button>
            )
          )}

          {totalAnswered > 0 && (
            <button
              type="button"
              onClick={handleResetQuiz}
              className="neo-btn px-4 py-1.5 bg-surface text-primary hover:text-brand font-semibold transition-colors"
            >
              ↻ {t("Làm lại toàn bộ", "Retry all")}
            </button>
          )}
        </div>
      </div>

      {/* Format Filter Tabs + Procedural Generator Button */}
      {!isReviewMode && (
        <div className="px-3 sm:px-4 py-2.5 bg-canvas border-b border-grid flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 font-mono text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap sm:flex-wrap pb-0.5 sm:pb-0">
            {(
              [
                {
                  id: "all" as const,
                  label: t("Tất cả", "All"),
                  count: allQuestions.length,
                },
                {
                  id: "mcq" as const,
                  label: t("Trắc nghiệm", "MCQ"),
                  count: countByType.mcq,
                },
                {
                  id: "true_false" as const,
                  label: t("Đúng / Sai", "True / False"),
                  count: countByType.true_false,
                },
                {
                  id: "fill_blank" as const,
                  label: t("Điền chỗ trống", "Fill blank"),
                  count: countByType.fill_blank,
                },
                {
                  id: "predict_output" as const,
                  label: t("Đoán kết quả", "Predict output"),
                  count: countByType.predict_output,
                },
              ] as const
            ).map((tab) => {
              const active = activeTypeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTypeFilter(tab.id)}
                  className={`px-2.5 py-1.5 border font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "bg-brand text-white border-brand"
                      : "bg-surface text-secondary border-grid hover:border-brand hover:text-primary"
                  }`}
                >
                  {tab.label}{" "}
                  <span className={active ? "opacity-90" : "text-muted"}>
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {generatedQuestions.length > 0 && (
              <button
                type="button"
                onClick={handleClearGenerated}
                className="px-2.5 py-1.5 bg-surface border border-grid text-muted hover:text-primary transition-colors text-[11px] whitespace-nowrap"
              >
                ✕ {t("Ẩn câu sinh thêm", "Clear generated")}
              </button>
            )}
            <button
              type="button"
              onClick={handleGenerateMore}
              className="px-3 py-1.5 bg-purple-500/15 border border-purple-500/40 text-purple-500 hover:bg-purple-500 hover:text-white font-semibold transition-colors whitespace-nowrap"
              title={t(
                "Tự động sinh 4 câu hỏi mới (Đúng/Sai, Điền chỗ trống, Đoán kết quả) theo đúng nội dung bài này",
                "Generate 4 fresh practice questions for this lesson"
              )}
            >
              🎲 {t("Sinh thêm câu luyện tập mới", "Generate fresh questions")}
            </button>
          </div>
        </div>
      )}

      {/* Review Wrong Mode Banner */}
      {isReviewMode && (
        <div className="px-4 py-3 bg-rose-500/10 border-b border-rose-500/30 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 bg-rose-500 text-white font-bold text-[11px]">
              🎯 {t("CHẾ ĐỘ ÔN CÂU SAI", "WRONG-ANSWER REVIEW")}
            </span>
            <span className="text-primary font-semibold">
              {reviewRemainingCount > 0
                ? t(
                    `Đang ôn ${displayedQuestions.length} câu từng làm sai (còn ${reviewRemainingCount} câu chưa trả lời).`,
                    `Reviewing ${displayedQuestions.length} previously missed questions (${reviewRemainingCount} left).`
                  )
                : reviewCorrectCount === displayedQuestions.length
                ? t(
                    `🎉 Tuyệt vời! Em đã sửa đúng cả ${displayedQuestions.length}/${displayedQuestions.length} câu!`,
                    `🎉 Awesome! You fixed all ${displayedQuestions.length}/${displayedQuestions.length} questions!`
                  )
                : t(
                    `Đã ôn xong: đúng ${reviewCorrectCount}/${displayedQuestions.length} câu.`,
                    `Review finished: ${reviewCorrectCount}/${displayedQuestions.length} correct.`
                  )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {reviewRemainingCount === 0 && wrongCount > 0 && (
              <button
                type="button"
                onClick={handleStartReviewWrong}
                className="px-2.5 py-1 bg-rose-500 text-white font-semibold hover:opacity-90 transition-opacity"
              >
                ↻ {t(`Ôn tiếp ${wrongCount} câu còn sai`, `Retry ${wrongCount} still wrong`)}
              </button>
            )}
            <button
              type="button"
              onClick={handleExitReviewMode}
              className="px-2.5 py-1 bg-surface border border-grid text-primary hover:border-brand hover:text-brand font-semibold transition-colors"
            >
              ← {t("Về danh sách đầy đủ", "Back to all")}
            </button>
          </div>
        </div>
      )}

      {/* Unanswered quick-jump banner when almost done */}
      {!isReviewMode &&
        activeTypeFilter === "all" &&
        totalAnswered > 0 &&
        !isAllAnswered &&
        unansweredQuestions.length <= 8 && (
          <div className="px-4 py-2.5 bg-brand/5 border-b border-brand/20 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-secondary flex items-center gap-1.5">
              <span className="text-brand font-bold">
                ℹ {t("Còn lại:", "Remaining:")}
              </span>
              <span>
                {t(
                  `Còn ${unansweredQuestions.length} câu chưa trả lời.`,
                  `${unansweredQuestions.length} unanswered questions remaining.`
                )}
              </span>
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-muted text-[11px]">
                {t("Nhảy tới:", "Jump to:")}
              </span>
              {unansweredQuestions.map((uq) => {
                const qNum = allQuestions.findIndex((x) => x.id === uq.id) + 1;
                return (
                  <button
                    key={uq.id}
                    type="button"
                    onClick={() => scrollToQuestion(qNum)}
                    className="px-1.5 py-0.5 bg-canvas border border-brand/40 text-brand font-bold hover:bg-brand hover:text-white transition-colors text-[11px]"
                  >
                    C{qNum}
                  </button>
                );
              })}
            </div>
          </div>
        )}

      {/* Summary score banner automatically shown when all questions are answered */}
      {isAllAnswered && (
        <div className="p-4 bg-subtle border-b border-grid flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`text-sm font-bold ${
                correctCount === allQuestions.length
                  ? "text-emerald-500"
                  : "text-brand"
              }`}
            >
              {correctCount === allQuestions.length
                ? t(
                    "🎉 XUẤT SẮC! EM ĐÃ TRẢ LỜI ĐÚNG TẤT CẢ!",
                    "🎉 EXCELLENT! ALL ANSWERS CORRECT!"
                  )
                : t(
                    `HOÀN THÀNH: ${correctCount}/${allQuestions.length} CÂU ĐÚNG`,
                    `COMPLETED: ${correctCount}/${allQuestions.length} CORRECT`
                  )}
            </span>
            <span className="text-grid-strong">|</span>
            <span className="text-secondary">
              {t("Điểm:", "Score:")}{" "}
              <strong className="text-emerald-500 text-sm">{score10}/10</strong>
            </span>
            <span className="text-grid-strong">|</span>
            <span className="text-secondary">
              {t("Tỷ lệ:", "Accuracy:")}{" "}
              <strong>
                {Math.round((correctCount / allQuestions.length) * 100)}%
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {wrongCount > 0 && !isReviewMode && (
              <button
                type="button"
                onClick={handleStartReviewWrong}
                className="px-3 py-1 bg-rose-500 text-white font-semibold hover:opacity-90 transition-opacity"
              >
                🎯 {t(`Ôn lại ${wrongCount} câu sai`, `Review ${wrongCount} wrong`)}
              </button>
            )}
            <button
              type="button"
              onClick={handleResetQuiz}
              className="px-3 py-1 bg-surface border border-grid text-primary hover:border-brand hover:text-brand font-semibold transition-colors"
            >
              ↻ {t("Làm lại", "Retry")}
            </button>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="p-3 sm:p-5 space-y-4 sm:space-y-6">
        {displayedQuestions.map((q) => {
          const qIndex = allQuestions.findIndex((item) => item.id === q.id);
          const qType = getQuizQuestionType(q);
          const typeMeta = TYPE_BADGE_META[qType];
          const selected = selectedAnswers[q.id];
          const isAnswered = selected !== undefined;
          const isCorrect = isAnswered && isQuizAnswerCorrect(q, selected);

          return (
            <div
              key={q.id}
              id={`quiz-question-${qIndex + 1}`}
              className={`p-3.5 sm:p-4 bg-canvas transition-all space-y-3 font-mono text-xs ${
                isAnswered
                  ? isCorrect
                    ? "neo-box-sm border-emerald-500/40"
                    : "neo-box-sm border-rose-500/40"
                  : "neo-box-sm border-grid"
              }`}
            >
              {/* Question title + type badge */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 border font-bold text-xs shrink-0 ${
                        !isAnswered
                          ? "bg-brand/10 border-brand/40 text-brand"
                          : isCorrect
                          ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-500"
                          : "bg-rose-500/15 border-rose-500/50 text-rose-500"
                      }`}
                    >
                      Câu {qIndex + 1}
                    </span>
                    <span
                      className={`px-2 py-0.5 border font-semibold text-[11px] ${typeMeta.className}`}
                    >
                      {t(typeMeta.labelVi, typeMeta.labelEn)}
                    </span>
                    {q.isGenerated && (
                      <span className="px-2 py-0.5 border border-purple-500/40 bg-purple-500/10 text-purple-500 font-semibold text-[10px]">
                        🎲 {t("Đề sinh mới", "Fresh")}
                      </span>
                    )}
                  </div>
                  <div className="text-primary font-bold text-base sm:text-[17px] leading-relaxed whitespace-pre-line">
                    {q.question}
                  </div>
                </div>

                {isAnswered && (
                  <span
                    className={`text-xs font-bold shrink-0 ${
                      isCorrect ? "text-emerald-500" : "text-rose-500"
                    }`}
                  >
                    {isCorrect
                      ? t("✓ Chính xác", "✓ Correct")
                      : t("✕ Chưa đúng", "✕ Incorrect")}
                  </span>
                )}
              </div>

              {/* Optional Python Code Snippet */}
              {q.codeSnippet &&
                renderCodeSnippet(q.codeSnippet, qType === "fill_blank")}

              {/* FORMAT 1: MULTIPLE CHOICE (4 OPTIONS) */}
              {qType === "mcq" && q.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {q.options.map((optText, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isThisSelected = selected === optIdx;
                    const isThisCorrect = q.correctIndex === optIdx;

                    let optClass =
                      "border-grid bg-surface text-secondary hover:border-brand hover:text-primary cursor-pointer";

                    if (isAnswered) {
                      if (isThisCorrect) {
                        optClass =
                          "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold cursor-default";
                      } else if (isThisSelected && !isCorrect) {
                        optClass =
                          "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-semibold line-through cursor-default";
                      } else {
                        optClass =
                          "border-grid bg-surface/40 text-muted opacity-70 cursor-default";
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => commitAnswer(q.id, optIdx)}
                        className={`p-3.5 min-h-[44px] border text-left flex items-start gap-2.5 text-sm sm:text-base transition-colors ${optClass}`}
                      >
                        <span className="font-bold shrink-0">[{letter}]</span>
                        <span className="leading-relaxed flex-1">
                          {optText}
                        </span>
                        {isAnswered && isThisCorrect && (
                          <span className="font-bold shrink-0 text-emerald-500">
                            ✓
                          </span>
                        )}
                        {isAnswered && isThisSelected && !isCorrect && (
                          <span className="font-bold shrink-0 text-rose-500">
                            ✕
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* FORMAT 2: TRUE / FALSE */}
              {qType === "true_false" && (
                <div className="grid grid-cols-2 gap-3 pt-1 max-w-md">
                  {([true, false] as const).map((boolVal) => {
                    const isThisSelected = selected === boolVal;
                    const isThisCorrect = q.correctBool === boolVal;

                    let btnClass =
                      "border-grid bg-surface text-primary hover:border-brand cursor-pointer";
                    if (isAnswered) {
                      if (isThisCorrect) {
                        btnClass =
                          "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold cursor-default";
                      } else if (isThisSelected && !isCorrect) {
                        btnClass =
                          "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold cursor-default";
                      } else {
                        btnClass =
                          "border-grid bg-surface/40 text-muted opacity-60 cursor-default";
                      }
                    }

                    return (
                      <button
                        key={String(boolVal)}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => commitAnswer(q.id, boolVal)}
                        className={`py-3 min-h-[44px] px-4 border text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-colors ${btnClass}`}
                      >
                        <span>{boolVal ? "✓" : "✕"}</span>
                        <span>
                          {boolVal
                            ? t("ĐÚNG (True)", "TRUE")
                            : t("SAI (False)", "FALSE")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* FORMAT 3: FILL IN THE BLANK */}
              {qType === "fill_blank" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitTextAnswer(q);
                  }}
                  className="pt-1 space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      disabled={isAnswered}
                      value={
                        isAnswered
                          ? String(selected)
                          : draftInputs[q.id] ?? ""
                      }
                      onChange={(e) =>
                        setDraftInputs((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder={
                        q.placeholder ||
                        t("Nhập nội dung điền vào chỗ trống ___...", "Type the missing code...")
                      }
                      spellCheck={false}
                      autoCapitalize="none"
                      className={`input font-code flex-1 min-w-[200px] ${
                        isAnswered
                          ? isCorrect
                            ? "!border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold"
                            : "!border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold"
                          : ""
                      }`}
                    />
                    {!isAnswered && (
                      <button
                        type="submit"
                        disabled={!(draftInputs[q.id] ?? "").trim()}
                        className="btn btn-primary btn-sm h-10 px-4"
                      >
                        {t("Kiểm tra", "Check")}
                      </button>
                    )}
                  </div>
                  {!isAnswered && q.hint && (
                    <p className="text-xs text-muted">
                      💡 {t("Gợi ý:", "Hint:")} {q.hint}
                    </p>
                  )}
                </form>
              )}

              {/* FORMAT 4: PREDICT THE OUTPUT */}
              {qType === "predict_output" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitTextAnswer(q);
                  }}
                  className="pt-1 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2">
                    {q.multiline ? (
                      <textarea
                        rows={3}
                        disabled={isAnswered}
                        value={
                          isAnswered
                            ? String(selected)
                            : draftInputs[q.id] ?? ""
                        }
                        onChange={(e) =>
                          setDraftInputs((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder={t(
                          "Nhập kết quả in ra màn hình (mỗi dòng 1 giá trị)...",
                          "Type expected stdout (one line per print)..."
                        )}
                        spellCheck={false}
                        className={`input font-code flex-1 ${
                          isAnswered
                            ? isCorrect
                              ? "!border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold"
                              : "!border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold"
                            : ""
                        }`}
                      />
                    ) : (
                      <input
                        type="text"
                        disabled={isAnswered}
                        value={
                          isAnswered
                            ? String(selected)
                            : draftInputs[q.id] ?? ""
                        }
                        onChange={(e) =>
                          setDraftInputs((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder={t(
                          "Nhập kết quả màn hình sẽ in ra...",
                          "Type the exact output..."
                        )}
                        spellCheck={false}
                        autoCapitalize="none"
                        className={`input font-code flex-1 min-w-[200px] ${
                          isAnswered
                            ? isCorrect
                              ? "!border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold"
                              : "!border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold"
                            : ""
                        }`}
                      />
                    )}

                    {!isAnswered && (
                      <button
                        type="submit"
                        disabled={!(draftInputs[q.id] ?? "").trim()}
                        className="btn btn-primary btn-sm h-10 px-4 shrink-0"
                      >
                        {t("Kiểm tra kết quả", "Check output")}
                      </button>
                    )}
                  </div>
                </form>
              )}

              {/* Instant Explanation & Solution Feedback */}
              {isAnswered && (
                <div
                  className={`mt-2.5 p-3.5 border text-xs sm:text-sm leading-relaxed ${
                    isCorrect
                      ? "border-emerald-500/40 bg-emerald-500/5 text-primary"
                      : "border-rose-500/40 bg-rose-500/5 text-primary"
                  }`}
                >
                  <div className="font-bold flex flex-wrap items-center gap-1.5 mb-1.5 text-sm">
                    <span
                      className={
                        isCorrect ? "text-emerald-500" : "text-rose-500"
                      }
                    >
                      {isCorrect
                        ? t("✓ ĐÚNG:", "✓ CORRECT:")
                        : t("✕ CHƯA ĐÚNG:", "✕ INCORRECT:")}
                    </span>
                    <span className="text-secondary font-normal">
                      {t("Đáp án chính xác là", "The correct answer is")}{" "}
                      <strong className="text-emerald-600 dark:text-emerald-400 font-code whitespace-pre-wrap">
                        {getCorrectAnswerDisplay(q)}
                      </strong>
                    </span>
                  </div>
                  {q.explanation && (
                    <p className="text-secondary">💡 {q.explanation}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer bar */}
      <div className="p-3.5 bg-subtle border-t border-grid font-mono text-xs text-secondary flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            {t("Đã trả lời:", "Answered:")}{" "}
            <strong className={isAllAnswered ? "text-success" : "text-brand"}>
              {totalAnswered}
            </strong>
            /{allQuestions.length} {t("câu", "questions")}
          </span>
          {totalAnswered > 0 && (
            <>
              <span className="text-grid-strong">|</span>
              <span>
                {t("Đúng:", "Correct:")}{" "}
                <strong className="text-emerald-500">{correctCount}</strong>
              </span>
              <span className="text-grid-strong">|</span>
              <span>
                {t("Điểm tạm tính:", "Current score:")}{" "}
                <strong className="text-primary">{score10}/10</strong>
              </span>
            </>
          )}
        </div>

        {totalAnswered > 0 && (
          <button
            type="button"
            onClick={handleResetQuiz}
            className="px-4 py-1.5 bg-surface border border-grid text-primary hover:border-brand hover:text-brand font-semibold transition-colors"
          >
            ↻ {t("Làm lại toàn bộ", "Retry all")}
          </button>
        )}
      </div>
    </div>
  );
};
