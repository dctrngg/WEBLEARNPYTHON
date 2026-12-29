export interface VarMeta {
  label: string;
  placeholder: string;
  chips?: string[];
  multiline?: boolean;
}

export const THPT_SUBJECTS = [
  'Toán',
  'Vật lí',
  'Hóa học',
  'Sinh học',
  'Ngữ văn',
  'Lịch sử',
  'Địa lí',
  'Tiếng Anh',
  'Tin học',
  'GDKT&PL',
] as const;

export const COMMON_VAR_META: Record<string, VarMeta> = {
  mon_hoc: {
    label: 'Môn học',
    placeholder: 'VD: Toán, Vật lí, Ngữ văn...',
    chips: ['Toán', 'Vật lí', 'Hóa học', 'Sinh học', 'Ngữ văn', 'Lịch sử', 'Địa lí', 'Tiếng Anh', 'Tin học'],
  },
  lop: {
    label: 'Khối lớp',
    placeholder: 'VD: 10, 11 hoặc 12',
    chips: ['10', '11', '12'],
  },
  chu_de: {
    label: 'Chủ đề / Tên bài học',
    placeholder: 'VD: Hàm số lượng giác, Chiến dịch Điện Biên Phủ...',
  },
  muc_tieu: {
    label: 'Mục tiêu học tập',
    placeholder: 'VD: Ôn thi giữa kỳ, Hiểu bản chất...',
    chips: ['Ôn thi 15 phút', 'Ôn thi giữa kỳ', 'Ôn thi cuối kỳ', 'Ôn thi Tốt nghiệp THPT', 'Hiểu bản chất nhanh'],
  },
  so_cau: {
    label: 'Số lượng câu / ý',
    placeholder: 'VD: 10',
    chips: ['5', '10', '15', '20'],
  },
  do_kho: {
    label: 'Mức độ khó',
    placeholder: 'VD: Cơ bản đến Vận dụng',
    chips: ['Nhận biết - Thông hiểu', 'Cơ bản đến Vận dụng', 'Vận dụng cao'],
  },
  phong_cach: {
    label: 'Phong cách trình bày / hình ảnh',
    placeholder: 'VD: Minh họa phẳng hiện đại, màu sắc rõ ràng...',
    chips: ['Infographic phẳng sạch sẽ', 'Sơ đồ giáo khoa dễ nhìn', 'Minh họa 3D thân thiện', 'Phong cách tối giản học thuật'],
  },
  noi_dung: {
    label: 'Nội dung / Đoạn văn / Đề bài cần xử lý',
    placeholder: 'Dán nội dung bài học, câu hỏi hoặc ý chính vào đây...',
    multiline: true,
  },
  thoi_gian: {
    label: 'Thời gian ôn / thuyết trình',
    placeholder: 'VD: 45 phút, 7 phút...',
    chips: ['5 phút', '15 phút', '30 phút', '45 phút', '7 ngày'],
  },
  doi_tuong: {
    label: 'Đối tượng người xem / trình độ',
    placeholder: 'VD: Học sinh lớp 11 mất gốc phần này',
    chips: ['Bạn cùng lớp THPT', 'Người mới bắt đầu', 'Ôn thi học sinh giỏi'],
  },
  ngon_ngu: {
    label: 'Ngôn ngữ đầu ra',
    placeholder: 'VD: Tiếng Việt',
    chips: ['Tiếng Việt', 'Tiếng Anh', 'Song ngữ Việt - Anh'],
  },
};

export function extractVariables(template: string): string[] {
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  const seen = new Set<string>();
  const result: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(template)) !== null) {
    const key = match[1];
    if (!seen.has(key)) {
      seen.add(key);
      result.push(key);
    }
  }
  return result;
}

export function parseVarHints(hintsStr?: string): Record<string, string> {
  const map: Record<string, string> = {};
  if (!hintsStr) return map;
  const parts = hintsStr.split(/[;\n]+/);
  for (const part of parts) {
    const idx = part.indexOf(':');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key && val) {
      map[key] = val;
    }
  }
  return map;
}

export function formatVarLabel(key: string): string {
  if (COMMON_VAR_META[key]) return COMMON_VAR_META[key].label;
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export interface PromptSegment {
  type: 'text' | 'filled' | 'placeholder';
  content: string;
  key?: string;
}

export function buildPromptSegments(template: string, values: Record<string, string>): PromptSegment[] {
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  const segments: PromptSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(template)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: template.slice(lastIndex, match.index) });
    }
    const key = match[1];
    const val = (values[key] ?? '').trim();
    if (val) {
      segments.push({ type: 'filled', content: val, key });
    } else {
      segments.push({ type: 'placeholder', content: `{{${key}}}`, key });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < template.length) {
    segments.push({ type: 'text', content: template.slice(lastIndex) });
  }

  return segments;
}

export function renderPrompt(template: string, values: Record<string, string>): string {
  return buildPromptSegments(template, values)
    .map((seg) => seg.content)
    .join('');
}
