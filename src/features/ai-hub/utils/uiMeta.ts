import type { PromptCategory, SurfaceId, ToolCategory } from '../types';

export const SURFACE_OPTIONS: {
  id: SurfaceId;
  label: string;
  shortLabel: string;
  swatch: string;
  accentSwatch: string;
}[] = [
  { id: 'warm-cream', label: 'Warm Cream', shortLabel: 'CREAM', swatch: '#F3EFE6', accentSwatch: '#E5411A' },
  { id: 'klein-chalk', label: 'Klein Chalk', shortLabel: 'CHALK', swatch: '#F2F1EC', accentSwatch: '#0038FF' },
  { id: 'dark-matte', label: 'Dark Matte', shortLabel: 'MATTE', swatch: '#121210', accentSwatch: '#E5411A' },
];

export const TOOL_CATEGORY_META: Record<
  ToolCategory,
  {
    code: string;
    label: string;
    shortLabel: string;
    pigment: string;
  }
> = {
  notebooklm: {
    code: 'NLM',
    label: 'NotebookLM & Học theo nguồn',
    shortLabel: 'NotebookLM',
    pigment: '#137A58', // OLFA Green
  },
  pdf: {
    code: 'PDF',
    label: 'Phân tích file PDF & Nguồn',
    shortLabel: 'Phân tích PDF',
    pigment: '#E5411A', // Signal Vermilion
  },
  outline: {
    code: 'OUT',
    label: 'Soạn đề cương & Slide',
    shortLabel: 'Đề cương & Slide',
    pigment: '#0038FF', // Klein Cobalt
  },
  image: {
    code: 'IMG',
    label: 'Tạo hình ảnh minh họa',
    shortLabel: 'Tạo hình ảnh',
    pigment: '#0E8A8C', // Alvin Teal
  },
  assistant: {
    code: 'AST',
    label: 'Trợ lý AI đa năng',
    shortLabel: 'Trợ lý đa năng',
    pigment: '#D97706', // Sunlit Ochre dark
  },
};

export const PROMPT_CATEGORY_META: Record<
  PromptCategory,
  {
    code: string;
    label: string;
    shortLabel: string;
    pigment: string;
  }
> = {
  notebooklm: {
    code: 'NLM',
    label: 'NotebookLM',
    shortLabel: 'NotebookLM',
    pigment: '#137A58',
  },
  pdf: {
    code: 'PDF',
    label: 'Phân tích PDF',
    shortLabel: 'Phân tích PDF',
    pigment: '#E5411A',
  },
  outline: {
    code: 'OUT',
    label: 'Soạn đề cương',
    shortLabel: 'Soạn đề cương',
    pigment: '#0038FF',
  },
  image: {
    code: 'IMG',
    label: 'Tạo hình ảnh',
    shortLabel: 'Tạo hình ảnh',
    pigment: '#0E8A8C',
  },
  exam: {
    code: 'EXM',
    label: 'Luyện đề & Quiz',
    shortLabel: 'Luyện đề',
    pigment: '#F2385A', // Coral Punch
  },
};

export function formatIndex(n: number): string {
  return String(n + 1).padStart(2, '0');
}

export function formatRelativeTime(iso: string | null): string {
  if (!iso) return 'Chưa đồng bộ';
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Vừa xong';
    if (mins < 60) return `${mins} phút trước`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} giờ trước`;
    return new Date(iso).toLocaleDateString('vi-VN');
  } catch {
    return 'Vừa xong';
  }
}
