import { doc, getDoc, getDocFromServer, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../firebase/config";
import { QUIZ_OVERRIDES_DOC_ID } from "./firestoreService";
import type { QuizQuestion } from "./quizService";

/**
 * 1-Doc Bundled Quiz Overrides Service (Spark Plan Quota Safe)
 * Stores ONLY instructor-edited / custom / hidden quiz questions in a single Firestore doc:
 *   assignments/__quiz_overrides__
 * - Students: max 1 Firestore Read per 12 hours (cached in localStorage).
 * - Admin: 1 Firestore Write per save.
 */

const LS_OVERRIDES_KEY = "chroma_quiz_overrides_v1";
const LS_OVERRIDES_CACHED_AT_KEY = "chroma_quiz_overrides_cache_time_v1";
const OVERRIDES_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

export const QUIZ_OVERRIDES_EVENT = "chroma-quiz-overrides-updated";

export interface QuizOverridesBundle {
  overrides: Record<string, QuizQuestion>;
  custom: QuizQuestion[];
  deletedIds: string[];
  updatedAt: string;
}

const EMPTY_BUNDLE: QuizOverridesBundle = {
  overrides: {},
  custom: [],
  deletedIds: [],
  updatedAt: "",
};

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function normalizeBundle(raw: unknown): QuizOverridesBundle {
  if (!raw || typeof raw !== "object") return { ...EMPTY_BUNDLE };
  const obj = raw as Partial<QuizOverridesBundle>;
  return {
    overrides:
      obj.overrides && typeof obj.overrides === "object"
        ? { ...obj.overrides }
        : {},
    custom: Array.isArray(obj.custom) ? [...obj.custom] : [],
    deletedIds: Array.isArray(obj.deletedIds) ? [...obj.deletedIds] : [],
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : "",
  };
}

export function getCachedQuizOverrides(): QuizOverridesBundle {
  try {
    const raw = localStorage.getItem(LS_OVERRIDES_KEY);
    if (!raw) return { ...EMPTY_BUNDLE };
    return normalizeBundle(JSON.parse(raw));
  } catch {
    return { ...EMPTY_BUNDLE };
  }
}

function writeLocalOverrides(bundle: QuizOverridesBundle): void {
  try {
    localStorage.setItem(LS_OVERRIDES_KEY, JSON.stringify(bundle));
    localStorage.setItem(LS_OVERRIDES_CACHED_AT_KEY, String(Date.now()));
    window.dispatchEvent(new Event(QUIZ_OVERRIDES_EVENT));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

let inFlightFetch: Promise<QuizOverridesBundle> | null = null;

/**
 * Loads quiz overrides from localStorage (12h TTL) or 1 single Firestore doc.
 */
export async function loadQuizOverrides(
  forceServer: boolean = false
): Promise<QuizOverridesBundle> {
  if (!forceServer) {
    try {
      const cachedAt = Number(
        localStorage.getItem(LS_OVERRIDES_CACHED_AT_KEY) || "0"
      );
      if (cachedAt > 0 && Date.now() - cachedAt < OVERRIDES_CACHE_TTL_MS) {
        return getCachedQuizOverrides();
      }
    } catch {
      // ignore
    }
  }

  if (!isFirebaseConfigured || !db) {
    return getCachedQuizOverrides();
  }

  if (inFlightFetch && !forceServer) {
    return inFlightFetch;
  }

  const run = (async () => {
    try {
      const ref = doc(db, "assignments", QUIZ_OVERRIDES_DOC_ID);
      const snap = forceServer
        ? await getDocFromServer(ref).catch(() => getDoc(ref))
        : await getDoc(ref);

      const bundle = snap.exists()
        ? normalizeBundle(snap.data())
        : { ...EMPTY_BUNDLE };
      writeLocalOverrides(bundle);
      return bundle;
    } catch (err) {
      console.warn("[QuizOverrides] Không thể đọc từ Cloud, dùng bản cache:", err);
      return getCachedQuizOverrides();
    } finally {
      inFlightFetch = null;
    }
  })();

  if (!forceServer) {
    inFlightFetch = run;
  }
  return run;
}

/**
 * Saves the entire overrides bundle in 1 single Firestore Write + updates local cache.
 */
export async function saveQuizOverrides(
  bundle: QuizOverridesBundle
): Promise<{ bundle: QuizOverridesBundle; cloudSaved: boolean }> {
  const nextBundle: QuizOverridesBundle = stripUndefinedDeep({
    overrides: bundle.overrides || {},
    custom: bundle.custom || [],
    deletedIds: Array.from(new Set(bundle.deletedIds || [])),
    updatedAt: new Date().toISOString(),
  });

  writeLocalOverrides(nextBundle);

  if (!isFirebaseConfigured || !db) {
    return { bundle: nextBundle, cloudSaved: false };
  }

  try {
    await setDoc(doc(db, "assignments", QUIZ_OVERRIDES_DOC_ID), nextBundle);
    return { bundle: nextBundle, cloudSaved: true };
  } catch (err) {
    console.warn("[QuizOverrides] Lỗi ghi Firestore:", err);
    return { bundle: nextBundle, cloudSaved: false };
  }
}

export async function upsertQuizQuestionOverride(
  question: QuizQuestion,
  isCustomQuestion: boolean
): Promise<{ bundle: QuizOverridesBundle; cloudSaved: boolean }> {
  const current = getCachedQuizOverrides();
  const cleanQ = stripUndefinedDeep(question);

  if (isCustomQuestion) {
    const existsIdx = current.custom.findIndex((q) => q.id === cleanQ.id);
    const nextCustom =
      existsIdx >= 0
        ? current.custom.map((q, i) => (i === existsIdx ? cleanQ : q))
        : [cleanQ, ...current.custom];
    return saveQuizOverrides({
      ...current,
      custom: nextCustom,
      deletedIds: current.deletedIds.filter((id) => id !== cleanQ.id),
    });
  }

  return saveQuizOverrides({
    ...current,
    overrides: {
      ...current.overrides,
      [cleanQ.id]: cleanQ,
    },
    deletedIds: current.deletedIds.filter((id) => id !== cleanQ.id),
  });
}

export async function resetBuiltInQuizOverride(
  questionId: string
): Promise<{ bundle: QuizOverridesBundle; cloudSaved: boolean }> {
  const current = getCachedQuizOverrides();
  const nextOverrides = { ...current.overrides };
  delete nextOverrides[questionId];
  return saveQuizOverrides({
    ...current,
    overrides: nextOverrides,
    deletedIds: current.deletedIds.filter((id) => id !== questionId),
  });
}

export async function deleteOrHideQuizQuestion(
  questionId: string,
  isCustomQuestion: boolean
): Promise<{ bundle: QuizOverridesBundle; cloudSaved: boolean }> {
  const current = getCachedQuizOverrides();
  if (isCustomQuestion) {
    return saveQuizOverrides({
      ...current,
      custom: current.custom.filter((q) => q.id !== questionId),
    });
  }
  return saveQuizOverrides({
    ...current,
    deletedIds: Array.from(new Set([...current.deletedIds, questionId])),
  });
}
