import {
  buildSheetCsvUrl,
  getActiveSheetId,
  SHEET_CACHE_STORAGE_KEY,
  SHEET_CACHE_TTL_MS,
  SHEET_TABS,
} from '../config/sheet';
import {
  DEFAULT_PLAYBOOKS,
  DEFAULT_PROMPTS,
  DEFAULT_TOOLS,
} from '../data/defaultData';
import type {
  DataSourceState,
  PlaybookItem,
  PlaybookStep,
  PromptCategory,
  PromptItem,
  ToolCategory,
  ToolItem,
} from '../types';
import { rowsToObjects } from './csvParser';

interface SheetCachePayload {
  sheetId: string;
  cachedAt: number;
  tools: ToolItem[];
  prompts: PromptItem[];
  playbooks: PlaybookItem[];
  tabStatus: {
    tools: 'sheet' | 'default';
    prompts: 'sheet' | 'default';
    playbooks: 'sheet' | 'default';
  };
}

export interface SyncResult {
  tools: ToolItem[];
  prompts: PromptItem[];
  playbooks: PlaybookItem[];
  state: DataSourceState;
}

const VALID_TOOL_CATS: ToolCategory[] = ['notebooklm', 'pdf', 'outline', 'image', 'assistant'];
const VALID_PROMPT_CATS: PromptCategory[] = ['notebooklm', 'pdf', 'outline', 'image', 'exam'];

function parseBoolean(val?: string): boolean {
  if (!val) return false;
  return ['true', '1', 'yes', 'x', 'co', 'có'].includes(val.trim().toLowerCase());
}

function splitList(val: string | undefined, sep: RegExp): string[] {
  if (!val) return [];
  return val
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function mapToolRows(rows: Record<string, string>[]): ToolItem[] {
  const mapped: ToolItem[] = [];
  rows.forEach((r, idx) => {
    const id = r.id?.trim();
    const name = r.name?.trim();
    if (!id || !name) return;

    const rawCat = (r.category || 'assistant').trim().toLowerCase() as ToolCategory;
    const category: ToolCategory = VALID_TOOL_CATS.includes(rawCat) ? rawCat : 'assistant';

    mapped.push({
      id,
      name,
      category,
      tagline: r.tagline || '',
      description: r.description || r.tagline || '',
      url: r.url || 'https://notebooklm.google.com',
      free_tier_note: r.free_tier_note || 'Miễn phí cơ bản',
      best_for: splitList(r.best_for, /[;|]/),
      featured: parseBoolean(r.featured),
      order: Number.parseInt(r.order || '', 10) || idx + 1,
    });
  });

  return mapped.sort((a, b) => a.order - b.order);
}

export function mapPromptRows(rows: Record<string, string>[]): PromptItem[] {
  const mapped: PromptItem[] = [];
  rows.forEach((r) => {
    const id = r.id?.trim();
    const title = r.title?.trim();
    const template = r.template?.trim();
    if (!id || !title || !template) return;

    const rawCat = (r.category || 'outline').trim().toLowerCase() as PromptCategory;
    const category: PromptCategory = VALID_PROMPT_CATS.includes(rawCat) ? rawCat : 'outline';

    const subjects = splitList(r.subjects, /[,;]/);
    const grades = splitList(r.grades, /[,;]/);

    mapped.push({
      id,
      title,
      tool_id: r.tool_id?.trim() || 'gemini',
      category,
      subjects: subjects.length > 0 ? subjects : ['Tất cả'],
      grades: grades.length > 0 ? grades : ['10', '11', '12'],
      template,
      var_hints: r.var_hints || undefined,
      tips: r.tips || undefined,
      featured: parseBoolean(r.featured),
    });
  });
  return mapped;
}

export function mapPlaybookRows(rows: Record<string, string>[]): PlaybookItem[] {
  const mapped: PlaybookItem[] = [];
  rows.forEach((r) => {
    const id = r.id?.trim();
    const title = r.title?.trim();
    if (!id || !title) return;

    const stepLines = (r.steps || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const steps: PlaybookStep[] = stepLines.map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      return {
        title: parts[0] || 'Bước thực hành',
        instruction: parts[1] || '',
        tool_id: parts[2] || undefined,
        prompt_id: parts[3] || undefined,
      };
    });

    const subjects = splitList(r.subjects, /[,;]/);
    mapped.push({
      id,
      title,
      goal: r.goal || '',
      duration: r.duration || '30 phút',
      subjects: subjects.length > 0 ? subjects : ['Tất cả'],
      steps,
    });
  });
  return mapped;
}

function readCache(sheetId: string): SheetCachePayload | null {
  try {
    const raw = localStorage.getItem(SHEET_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SheetCachePayload;
    if (parsed.sheetId !== sheetId) return null;
    if (Date.now() - parsed.cachedAt > SHEET_CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload: SheetCachePayload): void {
  try {
    localStorage.setItem(SHEET_CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

export function clearSheetCache(): void {
  try {
    localStorage.removeItem(SHEET_CACHE_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}

async function fetchTabCsv(sheetId: string, tabName: string): Promise<string> {
  const url = buildSheetCsvUrl(sheetId, tabName);
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    // Google returns HTML login page if sheet is private
    if (/^\s*<!doctype html/i.test(text) || /<html/i.test(text.slice(0, 200))) {
      throw new Error('Sheet chưa bật chia sẻ công khai ("Bất kỳ ai có liên kết đều xem được").');
    }
    return text;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function syncHubData(options?: { forceRefresh?: boolean; sheetId?: string }): Promise<SyncResult> {
  const sheetId = (options?.sheetId ?? getActiveSheetId()).trim();

  // Tier 1: No Sheet ID configured -> use built-in defaults
  if (!sheetId) {
    return {
      tools: DEFAULT_TOOLS,
      prompts: DEFAULT_PROMPTS,
      playbooks: DEFAULT_PLAYBOOKS,
      state: {
        source: 'default',
        sheetId: '',
        lastSyncedAt: null,
        isLoading: false,
        tabStatus: { tools: 'default', prompts: 'default', playbooks: 'default' },
      },
    };
  }

  // Tier 2: Check fresh local cache
  if (!options?.forceRefresh) {
    const cached = readCache(sheetId);
    if (cached) {
      return {
        tools: cached.tools,
        prompts: cached.prompts,
        playbooks: cached.playbooks,
        state: {
          source: 'cache',
          sheetId,
          lastSyncedAt: new Date(cached.cachedAt).toISOString(),
          isLoading: false,
          tabStatus: cached.tabStatus,
        },
      };
    }
  }

  // Tier 3: Live parallel fetch of 3 Google Sheets tabs with per-tab fallback
  const [toolsRes, promptsRes, playbooksRes] = await Promise.allSettled([
    fetchTabCsv(sheetId, SHEET_TABS.TOOLS),
    fetchTabCsv(sheetId, SHEET_TABS.PROMPTS),
    fetchTabCsv(sheetId, SHEET_TABS.PLAYBOOKS),
  ]);

  let tools = DEFAULT_TOOLS;
  let prompts = DEFAULT_PROMPTS;
  let playbooks = DEFAULT_PLAYBOOKS;
  const tabStatus: { tools: 'sheet' | 'default'; prompts: 'sheet' | 'default'; playbooks: 'sheet' | 'default' } = {
    tools: 'default',
    prompts: 'default',
    playbooks: 'default',
  };
  const errors: string[] = [];

  if (toolsRes.status === 'fulfilled') {
    const parsed = mapToolRows(rowsToObjects(toolsRes.value));
    if (parsed.length > 0) {
      tools = parsed;
      tabStatus.tools = 'sheet';
    } else {
      errors.push('Tab Tools trống hoặc sai tên cột.');
    }
  } else {
    errors.push(`Tools: ${toolsRes.reason instanceof Error ? toolsRes.reason.message : 'Lỗi tải'}`);
  }

  if (promptsRes.status === 'fulfilled') {
    const parsed = mapPromptRows(rowsToObjects(promptsRes.value));
    if (parsed.length > 0) {
      prompts = parsed;
      tabStatus.prompts = 'sheet';
    } else {
      errors.push('Tab Prompts trống hoặc sai tên cột.');
    }
  } else {
    errors.push(`Prompts: ${promptsRes.reason instanceof Error ? promptsRes.reason.message : 'Lỗi tải'}`);
  }

  if (playbooksRes.status === 'fulfilled') {
    const parsed = mapPlaybookRows(rowsToObjects(playbooksRes.value));
    if (parsed.length > 0) {
      playbooks = parsed;
      tabStatus.playbooks = 'sheet';
    } else {
      errors.push('Tab Playbooks trống hoặc sai tên cột.');
    }
  } else {
    errors.push(`Playbooks: ${playbooksRes.reason instanceof Error ? playbooksRes.reason.message : 'Lỗi tải'}`);
  }

  const sheetHits = [tabStatus.tools, tabStatus.prompts, tabStatus.playbooks].filter((s) => s === 'sheet').length;
  const now = Date.now();

  if (sheetHits > 0) {
    writeCache({ sheetId, cachedAt: now, tools, prompts, playbooks, tabStatus });
  }

  return {
    tools,
    prompts,
    playbooks,
    state: {
      source: sheetHits === 3 ? 'sheet' : sheetHits > 0 ? 'mixed' : 'default',
      sheetId,
      lastSyncedAt: sheetHits > 0 ? new Date(now).toISOString() : null,
      error: errors.length > 0 ? errors.join(' | ') : undefined,
      isLoading: false,
      tabStatus,
    },
  };
}
