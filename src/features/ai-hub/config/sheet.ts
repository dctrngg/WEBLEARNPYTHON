// Cấu hình nguồn dữ liệu Google Sheets (0 VNĐ CMS)
// Cách dùng: Điền Google Sheet ID vào biến môi trường VITE_GOOGLE_SHEET_ID
// hoặc gán trực tiếp vào DEFAULT_GOOGLE_SHEET_ID, hoặc dán ngay trong mục "Dữ liệu & Sheet" trên giao diện web.

export const DEFAULT_GOOGLE_SHEET_ID: string =
  (import.meta.env.VITE_GOOGLE_SHEET_ID as string | undefined)?.trim() || '';

export const SHEET_TABS = {
  TOOLS: 'Tools',
  PROMPTS: 'Prompts',
  PLAYBOOKS: 'Playbooks',
} as const;

export const SHEET_CACHE_TTL_MS = 15 * 60 * 1000; // 15 phút
export const SHEET_CACHE_STORAGE_KEY = 'ai_study_hub_sheet_cache_v1';
export const SHEET_ID_OVERRIDE_KEY = 'ai_study_hub_sheet_id_override';

export function getActiveSheetId(): string {
  try {
    const override = localStorage.getItem(SHEET_ID_OVERRIDE_KEY)?.trim();
    if (override !== undefined && override !== '') {
      return override;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_GOOGLE_SHEET_ID;
}

export function extractSheetIdFromInput(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  // Allow pasting the full Google Sheets URL or just the raw ID
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
}

export function saveSheetIdOverride(rawInput: string): string {
  const id = extractSheetIdFromInput(rawInput);
  try {
    if (id) {
      localStorage.setItem(SHEET_ID_OVERRIDE_KEY, id);
    } else {
      localStorage.removeItem(SHEET_ID_OVERRIDE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return id;
}

export function buildSheetCsvUrl(sheetId: string, tabName: string): string {
  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`;
}
