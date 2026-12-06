import rawQuizData from "./quizData.json";
import { INTERACTIVE_QUIZZES } from "./interactiveQuizData";
import { getCachedQuizOverrides } from "./quizOverridesService";

export type QuizQuestionType =
  | "mcq"
  | "true_false"
  | "fill_blank"
  | "predict_output";

export type QuizAnswerValue = number | boolean | string;

export interface QuizQuestion {
  id: string;
  lessonId: string;
  lessonNum: number;
  /** Defaults to "mcq" for legacy questions in quizData.json */
  type?: QuizQuestionType;
  question: string;
  /** Multiple-choice options (for type === "mcq") */
  options?: string[];
  correctIndex?: number;
  /** Correct boolean (for type === "true_false") */
  correctBool?: boolean;
  /** Accepted answers (for type === "fill_blank") */
  acceptedAnswers?: string[];
  placeholder?: string;
  /** Expected stdout (for type === "predict_output") */
  expectedOutput?: string;
  multiline?: boolean;
  /** Optional Python snippet displayed above the input/choices */
  codeSnippet?: string;
  /** Optional short hint for fill_blank / predict_output */
  hint?: string;
  explanation?: string;
  /** True if generated dynamically by quizGenerator.ts */
  isGenerated?: boolean;
}

const LEGACY_MCQ_QUIZZES: QuizQuestion[] = (rawQuizData as QuizQuestion[]).map(
  (q) => ({
    ...q,
    type: q.type || "mcq",
  })
);

export const BASE_QUIZZES: QuizQuestion[] = [
  ...LEGACY_MCQ_QUIZZES,
  ...INTERACTIVE_QUIZZES,
];

export const ALL_QUIZZES: QuizQuestion[] = BASE_QUIZZES;

/**
 * Returns the live quiz list with instructor overrides, custom questions, and hidden IDs applied.
 */
export function getEffectiveQuizzes(): QuizQuestion[] {
  const bundle = getCachedQuizOverrides();
  const hiddenSet = new Set(bundle.deletedIds || []);
  const overrides = bundle.overrides || {};

  const mergedBuiltIn = BASE_QUIZZES.filter((q) => !hiddenSet.has(q.id)).map(
    (q) => (overrides[q.id] ? { ...q, ...overrides[q.id] } : q)
  );
  const customActive = (bundle.custom || []).filter(
    (q) => q && q.id && !hiddenSet.has(q.id)
  );

  return [...customActive, ...mergedBuiltIn];
}

export function getQuizQuestionType(q: QuizQuestion): QuizQuestionType {
  return q.type || "mcq";
}

function normalizeFillAnswer(raw: string): string {
  return String(raw ?? "")
    .trim()
    .replace(/\s+/g, " ")
    // Allow flexible spacing around Python operators and delimiters
    .replace(/\s*([+\-*/%=,():[\]])\s*/g, "$1");
}

function normalizePredictOutput(raw: string): string {
  return String(raw ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

export function isQuizAnswerCorrect(
  q: QuizQuestion,
  answer: QuizAnswerValue | undefined
): boolean {
  if (answer === undefined) return false;
  const qType = getQuizQuestionType(q);

  if (qType === "mcq") {
    return typeof answer === "number" && answer === q.correctIndex;
  }

  if (qType === "true_false") {
    return typeof answer === "boolean" && answer === q.correctBool;
  }

  if (qType === "fill_blank") {
    if (typeof answer !== "string") return false;
    const norm = normalizeFillAnswer(answer);
    if (!norm) return false;
    return (q.acceptedAnswers || []).some(
      (acc) => normalizeFillAnswer(acc) === norm
    );
  }

  if (qType === "predict_output") {
    if (typeof answer !== "string") return false;
    return (
      normalizePredictOutput(answer) ===
      normalizePredictOutput(q.expectedOutput || "")
    );
  }

  return false;
}

export function getCorrectAnswerDisplay(q: QuizQuestion): string {
  const qType = getQuizQuestionType(q);
  if (qType === "mcq") {
    const idx = q.correctIndex ?? 0;
    const letter = String.fromCharCode(65 + idx);
    const opt = q.options?.[idx] ?? "";
    return `${letter}. ${opt}`;
  }
  if (qType === "true_false") {
    return q.correctBool ? "ĐÚNG (True)" : "SAI (False)";
  }
  if (qType === "fill_blank") {
    return q.acceptedAnswers?.[0] ?? "";
  }
  return q.expectedOutput ?? "";
}

/**
 * Get all quizzes (MCQ + Interactive + Instructor Overrides) for a specific lesson topic
 */
export function getQuizzesByLessonId(lessonId: string): QuizQuestion[] {
  return getEffectiveQuizzes().filter((q) => q.lessonId === lessonId);
}

/**
 * Get quizzes by lesson number (16 to 31)
 */
export function getQuizzesByLessonNum(lessonNum: number): QuizQuestion[] {
  return getEffectiveQuizzes().filter((q) => q.lessonNum === lessonNum);
}
