import type {
  PomodoroStats,
  StudentBackupPayload,
  StudyDeck,
  SubjectOutline,
  UserPrompt,
} from '../types';

export const STORAGE_KEYS = {
  SURFACE: 'ai_study_hub_surface',
  THEME: 'ai_study_hub_theme',
  PINNED_PROMPTS: 'ai_study_hub_pinned_prompts_v1',
  USER_PROMPTS: 'ai_study_hub_user_prompts_v1',
  PLAYBOOK_PROGRESS: 'ai_study_hub_playbook_progress_v1',
  STUDY_DECKS: 'ai_study_hub_decks_v1',
  OUTLINES: 'ai_study_hub_outlines_v1',
  POMODORO_STATS: 'ai_study_hub_pomodoro_stats_v1',
  FACT_CHECK_DONE: 'ai_study_hub_fact_check_v1',
} as const;

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota full or unavailable
  }
}

export function exportStudentBackup(data: {
  pinnedPromptIds: string[];
  userPrompts: UserPrompt[];
  playbookProgress: Record<string, number[]>;
  studyDecks: StudyDeck[];
  outlines: SubjectOutline[];
  pomodoroStats: PomodoroStats;
  factCheckDone: string[];
}): void {
  const payload: StudentBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    ...data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ai-study-hub-backup-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validateStudentBackup(raw: unknown): StudentBackupPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) return null;
  return {
    version: 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    pinnedPromptIds: Array.isArray(obj.pinnedPromptIds) ? (obj.pinnedPromptIds as string[]) : [],
    userPrompts: Array.isArray(obj.userPrompts) ? (obj.userPrompts as UserPrompt[]) : [],
    playbookProgress:
      obj.playbookProgress && typeof obj.playbookProgress === 'object'
        ? (obj.playbookProgress as Record<string, number[]>)
        : {},
    studyDecks: Array.isArray(obj.studyDecks) ? (obj.studyDecks as StudyDeck[]) : [],
    outlines: Array.isArray(obj.outlines) ? (obj.outlines as SubjectOutline[]) : [],
    pomodoroStats:
      obj.pomodoroStats && typeof obj.pomodoroStats === 'object'
        ? (obj.pomodoroStats as PomodoroStats)
        : { date: getTodayKey(), completedSessions: 0, totalMinutes: 0 },
    factCheckDone: Array.isArray(obj.factCheckDone) ? (obj.factCheckDone as string[]) : [],
  };
}
