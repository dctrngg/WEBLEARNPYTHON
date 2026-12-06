import React, { useEffect, useState } from "react";
import { QuizQuestion, getQuizzesByLessonId } from "../../services/quizService";
import { useLanguage } from "../../contexts/LanguageContext";
import { useAuth } from "../../contexts/AuthContext";
import {
  clearLessonQuizAnswers,
  getQuizUserKey,
  loadLessonQuizAnswers,
  saveLessonQuizAnswers,
} from "../../services/quizProgressStorage";

interface QuizSectionProps {
  lessonId: string;
  lessonCode: string;
}

export const QuizSection: React.FC<QuizSectionProps> = ({
  lessonId,
  lessonCode,
}) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const userKey = getQuizUserKey(user?.uid);
  const questions: QuizQuestion[] = getQuizzesByLessonId(lessonId);

  // Student answer state: questionId -> selectedIndex (persisted in localStorage per user & lesson)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(() =>
    loadLessonQuizAnswers(userKey, lessonId)
  );
  // Review Wrong Answers mode: filter to only questions that were previously answered incorrectly
  const [reviewWrongIds, setReviewWrongIds] = useState<string[] | null>(null);

  // Reload saved progress when lessonId or user changes
  useEffect(() => {
    setSelectedAnswers(loadLessonQuizAnswers(userKey, lessonId));
    setReviewWrongIds(null);
  }, [lessonId, userKey]);

  if (questions.length === 0) {
    return (
      <div className="p-6 bg-surface border border-grid font-mono text-xs text-muted text-center">
        {t(
          "Chuyên đề này đang cập nhật ngân hàng câu hỏi trắc nghiệm.",
          "Quizzes are being updated for this lesson module."
        )}
      </div>
    );
  }

  const handleSelectOption = (qId: string, optIdx: number) => {
    // Lock a question once the student has answered it and seen the correct answer
    if (selectedAnswers[qId] !== undefined) return;
    setSelectedAnswers((prev) => {
      const next = {
        ...prev,
        [qId]: optIdx,
      };
      saveLessonQuizAnswers(userKey, lessonId, next);
      return next;
    });
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setReviewWrongIds(null);
    clearLessonQuizAnswers(userKey, lessonId);
  };

  const wrongQuestions = questions.filter(
    (q) =>
      selectedAnswers[q.id] !== undefined &&
      selectedAnswers[q.id] !== q.correctIndex
  );

  const handleStartReviewWrong = () => {
    if (wrongQuestions.length === 0) return;
    const ids = wrongQuestions.map((q) => q.id);
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        delete next[id];
      });
      saveLessonQuizAnswers(userKey, lessonId, next);
      return next;
    });
    setReviewWrongIds(ids);
  };

  const handleExitReviewMode = () => {
    setReviewWrongIds(null);
  };

  const isReviewMode = reviewWrongIds !== null && reviewWrongIds.length > 0;
  const displayedQuestions = isReviewMode
    ? questions.filter((q) => reviewWrongIds.includes(q.id))
    : questions;
  const reviewRemainingCount = isReviewMode
    ? displayedQuestions.filter((q) => selectedAnswers[q.id] === undefined).length
    : 0;
  const reviewCorrectCount = isReviewMode
    ? displayedQuestions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length
    : 0;

  const unansweredQuestions = questions.filter(
    (q) => selectedAnswers[q.id] === undefined
  );
  const totalAnswered = questions.length - unansweredQuestions.length;
  const isAllAnswered = unansweredQuestions.length === 0;

  const scrollToQuestion = (idx: number) => {
    const el = document.getElementById(`quiz-question-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Live score calculation
  const correctCount = questions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;
  const wrongCount = totalAnswered - correctCount;

  const score10 =
    questions.length > 0
      ? ((correctCount / questions.length) * 10).toFixed(1)
      : "0";
  const progressPercent = Math.round((totalAnswered / questions.length) * 100);

  return (
    <div className="border border-grid bg-surface">
      {/* Header bar */}
      <div className="p-4 sm:p-5 bg-subtle border-b border-grid flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 bg-brand text-white font-mono text-xs sm:text-sm font-bold">
            TRẮC NGHIỆM
          </span>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-primary font-mono">
              {t(
                `ÔN TẬP LÝ THUYẾT TRẮC NGHIỆM — ${lessonCode.toUpperCase()}`,
                `MULTIPLE CHOICE QUIZ — ${lessonCode.toUpperCase()}`
              )}
            </h3>
            <p className="text-xs text-secondary font-mono mt-0.5">
              {t(
                `Chọn đáp án từng câu để xem kết quả đúng/sai và giải thích ngay lập tức (${questions.length} câu).`,
                `Select an answer on each question for instant feedback and explanation (${questions.length} questions).`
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
              {totalAnswered}/{questions.length}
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
              onClick={handleExitReviewMode}
              className="neo-btn px-3.5 py-1.5 bg-brand/10 border-brand/40 text-brand hover:bg-brand hover:text-white font-semibold transition-colors"
            >
              ← {t("Xem tất cả câu hỏi", "Show all questions")}
            </button>
          ) : (
            wrongCount > 0 && (
              <button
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
              onClick={handleResetQuiz}
              className="neo-btn px-4 py-1.5 bg-surface text-primary hover:text-brand font-semibold transition-colors"
            >
              ↻ {t("Làm lại toàn bộ", "Retry all")}
            </button>
          )}
        </div>
      </div>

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
                    `Đang ôn ${displayedQuestions.length} câu từng làm sai (còn ${reviewRemainingCount} câu chưa chọn).`,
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
                onClick={handleStartReviewWrong}
                className="px-2.5 py-1 bg-rose-500 text-white font-semibold hover:opacity-90 transition-opacity"
              >
                ↻ {t(`Ôn tiếp ${wrongCount} câu còn sai`, `Retry ${wrongCount} still wrong`)}
              </button>
            )}
            <button
              onClick={handleExitReviewMode}
              className="px-2.5 py-1 bg-surface border border-grid text-primary hover:border-brand hover:text-brand font-semibold transition-colors"
            >
              ← {t("Về danh sách đầy đủ", "Back to all")}
            </button>
          </div>
        </div>
      )}

      {/* Unanswered quick-jump banner when almost done */}
      {!isReviewMode && totalAnswered > 0 && !isAllAnswered && unansweredQuestions.length <= 8 && (
        <div className="px-4 py-2.5 bg-brand/5 border-b border-brand/20 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-secondary flex items-center gap-1.5">
            <span className="text-brand font-bold">ℹ {t("Còn lại:", "Remaining:")}</span>
            <span>
              {t(
                `Còn ${unansweredQuestions.length} câu chưa trả lời.`,
                `${unansweredQuestions.length} unanswered questions remaining.`
              )}
            </span>
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-muted text-[11px]">{t("Nhảy tới:", "Jump to:")}</span>
            {unansweredQuestions.map((uq) => {
              const qNum = questions.findIndex((x) => x.id === uq.id) + 1;
              return (
                <button
                  key={uq.id}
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
                correctCount === questions.length
                  ? "text-emerald-500"
                  : "text-brand"
              }`}
            >
              {correctCount === questions.length
                ? t(
                    "🎉 XUẤT SẮC! BẠN ĐÃ TRẢ LỜI ĐÚNG TẤT CẢ!",
                    "🎉 EXCELLENT! ALL ANSWERS CORRECT!"
                  )
                : t(
                    `HOÀN THÀNH: ${correctCount}/${questions.length} CÂU ĐÚNG`,
                    `COMPLETED: ${correctCount}/${questions.length} CORRECT`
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
              <strong>{Math.round((correctCount / questions.length) * 100)}%</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {wrongCount > 0 && !isReviewMode && (
              <button
                onClick={handleStartReviewWrong}
                className="px-3 py-1 bg-rose-500 text-white font-semibold hover:opacity-90 transition-opacity"
              >
                🎯 {t(`Ôn lại ${wrongCount} câu sai`, `Review ${wrongCount} wrong`)}
              </button>
            )}
            <button
              onClick={handleResetQuiz}
              className="px-3 py-1 bg-surface border border-grid text-primary hover:border-brand hover:text-brand font-semibold transition-colors"
            >
              ↻ {t("Làm lại", "Retry")}
            </button>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="p-5 space-y-6">
        {displayedQuestions.map((q) => {
          const qIndex = questions.findIndex((item) => item.id === q.id);
          const selected = selectedAnswers[q.id];
          const isAnswered = selected !== undefined;
          const isCorrect = isAnswered && selected === q.correctIndex;

          return (
            <div
              key={q.id}
              id={`quiz-question-${qIndex + 1}`}
              className={`p-4 bg-canvas transition-all space-y-3 font-mono text-xs ${
                isAnswered
                  ? isCorrect
                    ? "neo-box-sm border-emerald-500/40"
                    : "neo-box-sm border-rose-500/40"
                  : "neo-box-sm border-grid"
              }`}
            >
              {/* Question title */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`px-2.5 py-1 border font-bold text-xs sm:text-sm shrink-0 ${
                      !isAnswered
                        ? "bg-brand/10 border-brand/40 text-brand"
                        : isCorrect
                        ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-500"
                        : "bg-rose-500/15 border-rose-500/50 text-rose-500"
                    }`}
                  >
                    Câu {qIndex + 1}
                  </span>
                  <span className="text-primary font-bold text-base sm:text-[17px] leading-relaxed whitespace-pre-line">
                    {q.question}
                  </span>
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

              {/* 4 Options Grid */}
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
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`p-3.5 border text-left flex items-start gap-2.5 text-sm sm:text-base transition-colors ${optClass}`}
                    >
                      <span className="font-bold shrink-0">[{letter}]</span>
                      <span className="leading-relaxed flex-1">{optText}</span>
                      {isAnswered && isThisCorrect && (
                        <span className="font-bold shrink-0 text-emerald-500">✓</span>
                      )}
                      {isAnswered && isThisSelected && !isCorrect && (
                        <span className="font-bold shrink-0 text-rose-500">✕</span>
                      )}
                    </button>
                  );
                })}
              </div>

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
                    <span className={isCorrect ? "text-emerald-500" : "text-rose-500"}>
                      {isCorrect ? t("✓ ĐÚNG:", "✓ CORRECT:") : t("✕ CHƯA ĐÚNG:", "✕ INCORRECT:")}
                    </span>
                    <span className="text-secondary font-normal">
                      {t("Đáp án chính xác là", "The correct answer is")}{" "}
                      <strong className="text-emerald-600 dark:text-emerald-400 underline">
                        {String.fromCharCode(65 + q.correctIndex)}.{" "}
                        {q.options[q.correctIndex]}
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
            /{questions.length} {t("câu", "questions")}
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
