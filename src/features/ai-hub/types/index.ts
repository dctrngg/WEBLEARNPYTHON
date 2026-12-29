export type ToolCategory = 'notebooklm' | 'pdf' | 'outline' | 'image' | 'assistant';
export type PromptCategory = 'notebooklm' | 'pdf' | 'outline' | 'image' | 'exam';
export type TabId = 'tools' | 'prompts' | 'playbooks' | 'practice' | 'focus' | 'guide';
export type SurfaceId = 'warm-cream' | 'klein-chalk' | 'dark-matte';

export interface ToolItem {
  id: string;
  name: string;
  category: ToolCategory;
  tagline: string;
  description: string;
  url: string;
  free_tier_note: string;
  best_for: string[];
  featured: boolean;
  order: number;
}

export interface PromptItem {
  id: string;
  title: string;
  tool_id: string;
  category: PromptCategory;
  subjects: string[];
  grades: string[];
  template: string;
  var_hints?: string;
  tips?: string;
  featured: boolean;
  isCustom?: boolean;
  updatedAt?: string;
}

export interface UserPrompt extends PromptItem {
  isCustom: true;
  updatedAt: string;
}

export interface PlaybookStep {
  title: string;
  instruction: string;
  tool_id?: string;
  prompt_id?: string;
}

export interface PlaybookItem {
  id: string;
  title: string;
  goal: string;
  duration: string;
  subjects: string[];
  steps: PlaybookStep[];
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  hint?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  answer: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
}

export interface StudyDeck {
  id: string;
  title: string;
  subject: string;
  mode: 'quiz' | 'flashcard';
  createdAt: string;
  isSample?: boolean;
  flashcards?: FlashcardItem[];
  questions?: QuizQuestion[];
}

export interface OutlineTask {
  id: string;
  text: string;
  done: boolean;
}

export interface SubjectOutline {
  id: string;
  subject: string;
  title: string;
  tasks: OutlineTask[];
  createdAt: string;
}

export interface PomodoroStats {
  date: string; // YYYY-MM-DD
  completedSessions: number;
  totalMinutes: number;
}

export interface DataSourceState {
  source: 'default' | 'cache' | 'sheet' | 'mixed';
  sheetId: string;
  lastSyncedAt: string | null;
  error?: string;
  isLoading: boolean;
  tabStatus?: {
    tools: 'sheet' | 'default';
    prompts: 'sheet' | 'default';
    playbooks: 'sheet' | 'default';
  };
}

export interface StudentBackupPayload {
  version: number;
  exportedAt: string;
  pinnedPromptIds: string[];
  userPrompts: UserPrompt[];
  playbookProgress: Record<string, number[]>;
  studyDecks: StudyDeck[];
  outlines: SubjectOutline[];
  pomodoroStats: PomodoroStats;
  factCheckDone: string[];
}
