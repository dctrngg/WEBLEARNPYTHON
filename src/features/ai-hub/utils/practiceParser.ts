import type { FlashcardItem, QuizQuestion } from '../types';

function makeId(prefix: string, idx: number): string {
  return `${prefix}-${Date.now().toString(36)}-${idx}`;
}

export function generatePracticeMetaPrompt(
  mode: 'quiz' | 'flashcard',
  subject: string,
  topic: string,
  count: number
): string {
  const subj = subject.trim() || 'Tin học';
  const top = topic.trim() || 'Kiến thức trọng tâm bài vừa học';
  const n = Math.max(1, Math.min(30, count || 10));

  if (mode === 'quiz') {
    return `Bạn là giáo viên ${subj} THPT. Dựa trên tài liệu tôi đã cung cấp (hoặc chương trình SGK ${subj} mới), hãy tạo đúng ${n} câu hỏi trắc nghiệm khách quan về chủ đề "${top}".

YÊU CẦU ĐỊNH DẠNG BẮT BUỘC (không thêm lời mở đầu hay kết thúc, chỉ trả đúng mẫu sau):
Câu 1: [Nội dung câu hỏi ngắn gọn, rõ ràng]
A. [Phương án A]
B. [Phương án B]
C. [Phương án C]
D. [Phương án D]
Đáp án: [Chỉ ghi 1 chữ cái A, B, C hoặc D]
Giải thích: [Giải thích ngắn gọn 1-2 câu vì sao đúng]

Tiếp tục đánh số đến Câu ${n}.`;
  }

  return `Bạn là giáo viên ${subj} THPT. Dựa trên tài liệu tôi đã cung cấp (hoặc chương trình SGK ${subj} mới), hãy tạo đúng ${n} thẻ Flashcard hỏi–đáp giúp ôn nhanh chủ đề "${top}".

YÊU CẦU ĐỊNH DẠNG BẮT BUỘC (không thêm lời mở đầu hay kết thúc, chỉ trả đúng mẫu sau):
Hỏi: [Khái niệm, công thức, sự kiện hoặc câu hỏi gợi nhớ ngắn gọn]
Đáp: [Câu trả lời súc tích, dễ thuộc, tối đa 2-3 câu]
Gợi ý: [Mẹo nhớ nhanh nếu có, hoặc bỏ trống]

Cách nhau bằng 1 dòng trống giữa các thẻ, tạo đủ ${n} thẻ.`;
}

function tryStripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json|text|markdown)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  return trimmed;
}

export function parseQuizInput(raw: string): {
  items: QuizQuestion[];
  warnings: string[];
  error?: string;
} {
  const cleaned = tryStripCodeFences(raw);
  const warnings: string[] = [];

  if (!cleaned) {
    return { items: [], warnings: [], error: 'Vui lòng dán nội dung câu hỏi từ AI vào ô trên.' };
  }

  // 1. Try JSON first if it looks like JSON
  if (cleaned.startsWith('[') || cleaned.startsWith('{')) {
    try {
      const parsed = JSON.parse(cleaned);
      const list = Array.isArray(parsed) ? parsed : parsed.questions || parsed.items || [];
      if (Array.isArray(list) && list.length > 0) {
        const items: QuizQuestion[] = [];
        list.forEach((entry, idx) => {
          const question = String(entry.question || entry.cau_hoi || entry.q || '').trim();
          const rawOpts = entry.options || entry.choices || {};
          const keys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
          const options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[] = [];

          if (Array.isArray(rawOpts)) {
            keys.forEach((k, ki) => {
              const val = String(rawOpts[ki] ?? '').replace(/^[A-D][.):]\s*/i, '').trim();
              if (val) options.push({ key: k, text: val });
            });
          } else if (rawOpts && typeof rawOpts === 'object') {
            keys.forEach((k) => {
              const val = String(rawOpts[k] ?? rawOpts[k.toLowerCase()] ?? '').trim();
              if (val) options.push({ key: k, text: val });
            });
          } else {
            keys.forEach((k) => {
              const val = String(entry[k] ?? entry[k.toLowerCase()] ?? '').trim();
              if (val) options.push({ key: k, text: val });
            });
          }

          const rawAns = String(entry.answer || entry.dap_an || entry.correct || 'A')
            .trim()
            .toUpperCase()
            .replace(/[^ABCD]/g, '');
          const answer = (['A', 'B', 'C', 'D'].includes(rawAns[0] || '') ? rawAns[0] : 'A') as
            | 'A'
            | 'B'
            | 'C'
            | 'D';
          const explanation = String(entry.explanation || entry.giai_thich || '').trim() || undefined;

          if (question && options.length >= 2) {
            items.push({ id: makeId('q', idx), question, options, answer, explanation });
          } else {
            warnings.push(`Bỏ qua mục JSON số ${idx + 1} vì thiếu câu hỏi hoặc đáp án.`);
          }
        });

        if (items.length > 0) {
          return { items, warnings };
        }
      }
    } catch {
      // Fall through to structured plain-text parser
    }
  }

  // 2. Structured Vietnamese / English plain text
  const normalized = cleaned.replace(/\r\n/g, '\n');
  const blocks = normalized
    .split(/(?=(?:^|\n)\s*(?:\*{0,2}(?:Câu|Cau|Question|Q)\s*\d+\s*[:.)]|\d+\s*[.)]\s+\S))/i)
    .map((b) => b.trim())
    .filter(Boolean);

  const items: QuizQuestion[] = [];

  blocks.forEach((block, idx) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 3) return;

    const questionParts: string[] = [];
    const options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[] = [];
    let answer: 'A' | 'B' | 'C' | 'D' | null = null;
    let explanationParts: string[] = [];
    let section: 'q' | 'opt' | 'exp' = 'q';

    for (const rawLine of lines) {
      const line = rawLine.replace(/^\*\*|\*\*$/g, '').trim();

      const ansMatch = line.match(
        /^(?:\*{0,2}(?:Đáp án|Dap an|Đáp án đúng|Answer|Key)\s*[:.]\s*\*{0,2})\s*([A-D])\b/i
      );
      if (ansMatch) {
        answer = ansMatch[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
        section = 'opt';
        // Check if explanation is inline after answer
        const inlineExp = line.match(/(?:Giải thích|Giai thich|Explanation)\s*[:.]\s*(.+)$/i);
        if (inlineExp && inlineExp[1]) {
          explanationParts.push(inlineExp[1].trim());
          section = 'exp';
        }
        continue;
      }

      const expMatch = line.match(/^(?:\*{0,2}(?:Giải thích|Giai thich|Explanation|Lý do)\s*[:.]\s*\*{0,2})\s*(.*)$/i);
      if (expMatch) {
        section = 'exp';
        if (expMatch[1]?.trim()) explanationParts.push(expMatch[1].trim());
        continue;
      }

      const optMatch = line.match(/^\*?([A-D])\*?\s*[.):]\s*(.+)$/);
      if (optMatch && (section === 'q' || section === 'opt')) {
        section = 'opt';
        const key = optMatch[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
        let optText = optMatch[2].trim();
        // Support inline correct marker like "(đúng)" or "[x]"
        if (/\((?:đúng|correct)\)|\[đúng\]/i.test(optText)) {
          answer = key;
          optText = optText.replace(/\((?:đúng|correct)\)|\[đúng\]/gi, '').trim();
        }
        if (!options.some((o) => o.key === key)) {
          options.push({ key, text: optText });
        }
        continue;
      }

      if (section === 'q') {
        const cleanedQ = line
          .replace(/^(?:\*{0,2}(?:Câu|Cau|Question|Q)\s*\d+\s*[:.)]|\d+\s*[.)])\s*/i, '')
          .replace(/^\*\*|\*\*$/g, '')
          .trim();
        if (cleanedQ) questionParts.push(cleanedQ);
      } else if (section === 'exp') {
        explanationParts.push(line);
      } else if (section === 'opt' && options.length > 0 && !answer) {
        // Continuation line of last option
        options[options.length - 1].text += ' ' + line;
      }
    }

    const question = questionParts.join(' ').trim();
    if (!question || options.length < 2) {
      return;
    }

    if (!answer) {
      answer = 'A';
      warnings.push(`Câu ${items.length + 1} chưa ghi rõ "Đáp án:", tạm đặt mặc định là A.`);
    }

    items.push({
      id: makeId('q', idx),
      question,
      options,
      answer,
      explanation: explanationParts.join(' ').trim() || undefined,
    });
  });

  if (items.length === 0) {
    return {
      items: [],
      warnings,
      error:
        'Chưa nhận diện được câu hỏi. Hãy dùng định dạng "Câu 1: ... / A. ... / B. ... / C. ... / D. ... / Đáp án: A / Giải thích: ..." hoặc JSON.',
    };
  }

  return { items, warnings };
}

export function parseFlashcardInput(raw: string): {
  items: FlashcardItem[];
  warnings: string[];
  error?: string;
} {
  const cleaned = tryStripCodeFences(raw);
  const warnings: string[] = [];

  if (!cleaned) {
    return { items: [], warnings: [], error: 'Vui lòng dán nội dung Flashcard từ AI vào ô trên.' };
  }

  // 1. Try JSON
  if (cleaned.startsWith('[') || cleaned.startsWith('{')) {
    try {
      const parsed = JSON.parse(cleaned);
      const list = Array.isArray(parsed) ? parsed : parsed.flashcards || parsed.cards || parsed.items || [];
      if (Array.isArray(list) && list.length > 0) {
        const items: FlashcardItem[] = [];
        list.forEach((entry, idx) => {
          const front = String(entry.front || entry.question || entry.hoi || entry.q || '').trim();
          const back = String(entry.back || entry.answer || entry.dap || entry.a || '').trim();
          const hint = String(entry.hint || entry.goi_y || '').trim() || undefined;
          if (front && back) {
            items.push({ id: makeId('fc', idx), front, back, hint });
          } else {
            warnings.push(`Bỏ qua thẻ JSON số ${idx + 1} vì thiếu mặt trước hoặc mặt sau.`);
          }
        });
        if (items.length > 0) return { items, warnings };
      }
    } catch {
      // Fall through to text parser
    }
  }

  const normalized = cleaned.replace(/\r\n/g, '\n');

  // 2. Try "Hỏi: ... / Đáp: ..." or "Mặt trước: ... / Mặt sau: ..." or "Q: ... / A: ..."
  const qaBlocks = normalized
    .split(/(?=(?:^|\n)\s*\*{0,2}(?:Hỏi|Hoi|Câu hỏi|Mặt trước|Mat truoc|Front|Q|Thẻ\s*\d+)\s*[:.])/i)
    .map((b) => b.trim())
    .filter(Boolean);

  const qaItems: FlashcardItem[] = [];
  qaBlocks.forEach((block, idx) => {
    const cleanBlock = block.replace(/^(?:Thẻ\s*\d+\s*[:.]\s*\n?)/i, '').trim();
    const lines = cleanBlock
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    let frontParts: string[] = [];
    let backParts: string[] = [];
    let hintParts: string[] = [];
    let state: 'none' | 'front' | 'back' | 'hint' = 'none';

    for (const rawLine of lines) {
      const line = rawLine.replace(/^\*\*|\*\*$/g, '').trim();
      const fMatch = line.match(/^(?:Hỏi|Hoi|Câu hỏi|Mặt trước|Mat truoc|Front|Q)\s*[:.]\s*(.*)$/i);
      const bMatch = line.match(/^(?:Đáp|Dap|Trả lời|Đáp án|Mặt sau|Mat sau|Back|A)\s*[:.]\s*(.*)$/i);
      const hMatch = line.match(/^(?:Gợi ý|Goi y|Mẹo nhớ|Hint)\s*[:.]\s*(.*)$/i);

      if (fMatch) {
        state = 'front';
        if (fMatch[1]?.trim()) frontParts.push(fMatch[1].trim());
      } else if (bMatch) {
        state = 'back';
        if (bMatch[1]?.trim()) backParts.push(bMatch[1].trim());
      } else if (hMatch) {
        state = 'hint';
        if (hMatch[1]?.trim()) hintParts.push(hMatch[1].trim());
      } else if (state === 'front') {
        frontParts.push(line);
      } else if (state === 'back') {
        backParts.push(line);
      } else if (state === 'hint') {
        hintParts.push(line);
      }
    }

    const front = frontParts.join(' ').trim();
    const back = backParts.join(' ').trim();
    const hint = hintParts.join(' ').trim() || undefined;
    if (front && back) {
      qaItems.push({ id: makeId('fc', idx), front, back, hint });
    }
  });

  if (qaItems.length > 0) {
    return { items: qaItems, warnings };
  }

  // 3. Fallback: single-line "Front | Back" or "Front :: Back"
  const lineItems: FlashcardItem[] = [];
  const rawLines = normalized
    .split('\n')
    .map((l) => l.trim().replace(/^[-*•]\s*/, '').replace(/^\d+[.)]\s*/, ''))
    .filter(Boolean);

  rawLines.forEach((line, idx) => {
    const sep = line.includes('::') ? '::' : line.includes('|') ? '|' : null;
    if (!sep) return;
    const parts = line.split(sep).map((p) => p.trim());
    if (parts.length >= 2 && parts[0] && parts[1]) {
      const front = parts[0].replace(/^(?:Hỏi|Q|Mặt trước)\s*[:.]\s*/i, '').trim();
      const back = parts[1].replace(/^(?:Đáp|A|Mặt sau)\s*[:.]\s*/i, '').trim();
      const hint = parts[2]?.replace(/^(?:Gợi ý|Hint)\s*[:.]\s*/i, '').trim() || undefined;
      if (front && back) {
        lineItems.push({ id: makeId('fc', idx), front, back, hint });
      }
    }
  });

  if (lineItems.length > 0) {
    return { items: lineItems, warnings };
  }

  return {
    items: [],
    warnings,
    error: 'Chưa nhận diện được thẻ Flashcard. Hãy dùng mẫu "Hỏi: ... / Đáp: ..." hoặc "Mặt trước | Mặt sau" hoặc JSON.',
  };
}
