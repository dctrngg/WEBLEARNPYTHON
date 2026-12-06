import {
  isQuizAnswerCorrect,
  QuizAnswerValue,
  QuizQuestion,
} from "./quizService";

const STORAGE_PREFIX = "chroma_quiz_progress_v1_";
export const QUIZ_PROGRESS_EVENT = "chroma-quiz-progress-updated";

type LessonAnswerMap = Record<string, QuizAnswerValue>;
type AllLessonQuizMap = Record<string, LessonAnswerMap>;

export function getQuizUserKey(uid?: string | null): string {
  return uid && uid.trim() ? uid.trim() : "guest";
}

function readAll(userKey: string): AllLessonQuizMap {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${userKey}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(userKey: string, data: AllLessonQuizMap): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${userKey}`, JSON.stringify(data));
    window.dispatchEvent(new Event(QUIZ_PROGRESS_EVENT));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function loadLessonQuizAnswers(
  userKey: string,
  lessonId: string
): LessonAnswerMap {
  const all = readAll(userKey);
  const map = all[lessonId];
  return map && typeof map === "object" ? { ...map } : {};
}

export function saveLessonQuizAnswers(
  userKey: string,
  lessonId: string,
  answers: LessonAnswerMap
): void {
  const all = readAll(userKey);
  all[lessonId] = { ...answers };
  writeAll(userKey, all);
}

export function clearLessonQuizAnswers(
  userKey: string,
  lessonId: string
): void {
  const all = readAll(userKey);
  delete all[lessonId];
  writeAll(userKey, all);
}

export interface LessonQuizStats {
  total: number;
  answered: number;
  correct: number;
  wrong: number;
}

export function getLessonQuizStats(
  userKey: string,
  lessonId: string,
  questions: QuizQuestion[]
): LessonQuizStats {
  const answers = loadLessonQuizAnswers(userKey, lessonId);
  let answered = 0;
  let correct = 0;

  for (const q of questions) {
    const picked = answers[q.id];
    if (picked !== undefined) {
      answered += 1;
      if (isQuizAnswerCorrect(q, picked)) {
        correct += 1;
      }
    }
  }

  return {
    total: questions.length,
    answered,
    correct,
    wrong: answered - correct,
  };
}
