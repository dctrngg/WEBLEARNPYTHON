/**
 * Client-side Python helper utilities for CocoCode Student Workspace.
 * 100% browser-only (0 Firebase reads/writes):
 *  - Feature 1: Detect & strip `input("prompt")` strings that break auto-grading
 *  - Feature 4: Live static linter for common Grade 10 Python mistakes + formatter
 */

export interface InputPromptIssue {
  count: number;
  lines: number[];
}

export interface LiveLintDiagnostic {
  line: number;
  col: number;
  endCol: number;
  severity: "error" | "warning";
  messageVi: string;
  messageEn: string;
}

const INPUT_PROMPT_CALL_RE = /\binput\s*\(\s*([rRfFuUbB]{0,2})((['"])(?:\\.|(?!\3).)+\3)\s*\)/g;

const BLOCK_HEADER_RE =
  /^(if|elif|else|for|while|def|class|try|except|finally|with|match|case)\b/;

const CONDITION_HEADER_RE = /^(if|elif|while)\b\s+(.+):?\s*$/;

const VIET_TYPO_KEYWORDS: Record<string, string> = {
  prìnt: "print",
  prínt: "print",
  prịnt: "print",
  ìnput: "input",
  ínput: "input",
  whìle: "while",
  whíle: "while",
  fòr: "for",
  fór: "for",
  elìf: "elif",
  elíf: "elif",
  elsè: "else",
  elsé: "else",
  ìf: "if",
  íf: "if",
  rèturn: "return",
  réturn: "return",
  dèf: "def",
  déf: "def",
};

/**
 * Strips inline comments (#...) while respecting single/double-quoted strings.
 */
function stripLineComment(line: string): string {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === "#") {
      return line.slice(0, i);
    }
  }
  return line;
}

/**
 * Masks string literal contents with spaces (keeping exact column positions)
 * so regex checks like single `=` in `if` don't match text inside strings.
 */
function maskStringLiterals(line: string): string {
  let out = "";
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === "\\") {
        out += "  ";
        i++;
        continue;
      }
      if (ch === quote) {
        quote = null;
        out += ch;
      } else {
        out += " ";
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      out += ch;
    } else if (ch === "#") {
      out += line.slice(i);
      break;
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Feature 1: Detect `input("...")` / `input('...')` containing a non-empty prompt.
 * Skips comments and triple-quoted blocks.
 */
export function detectInputPromptIssue(code: string): InputPromptIssue | null {
  const lines = code.split(/\r?\n/);
  const matchedLines: number[] = [];
  let count = 0;
  let tripleQuote: string | null = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const raw = lines[idx];

    if (tripleQuote) {
      if (raw.includes(tripleQuote)) {
        tripleQuote = null;
      }
      continue;
    }

    const stripped = stripLineComment(raw);
    const tqMatch = stripped.match(/("""|''')/);
    if (tqMatch) {
      const marker = tqMatch[1];
      const first = stripped.indexOf(marker);
      const second = stripped.indexOf(marker, first + 3);
      if (second === -1) {
        tripleQuote = marker;
      }
      continue;
    }

    INPUT_PROMPT_CALL_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    let lineHasHit = false;
    while ((m = INPUT_PROMPT_CALL_RE.exec(stripped)) !== null) {
      const rawLiteral = m[2];
      // Ignore empty strings "" or ''
      if (rawLiteral.length > 2) {
        count++;
        lineHasHit = true;
      }
    }
    if (lineHasHit) {
      matchedLines.push(idx + 1);
    }
  }

  return count > 0 ? { count, lines: matchedLines } : null;
}

/**
 * Feature 1: Replace non-empty `input("...")` / `input('...')` prompts with `input()`,
 * preserving inline comments and surrounding code (e.g. `int(input("n="))` -> `int(input())`).
 */
export function stripInputPrompts(code: string): string {
  const lines = code.split(/\r?\n/);
  let tripleQuote: string | null = null;

  return lines
    .map((raw) => {
      if (tripleQuote) {
        if (raw.includes(tripleQuote)) {
          tripleQuote = null;
        }
        return raw;
      }

      // Split code portion vs inline comment
      let codePart = raw;
      let commentPart = "";
      let quote: string | null = null;
      for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        if (quote) {
          if (ch === "\\") {
            i++;
            continue;
          }
          if (ch === quote) quote = null;
          continue;
        }
        if (ch === "'" || ch === '"') {
          quote = ch;
        } else if (ch === "#") {
          codePart = raw.slice(0, i);
          commentPart = raw.slice(i);
          break;
        }
      }

      const tqMatch = codePart.match(/("""|''')/);
      if (tqMatch) {
        const marker = tqMatch[1];
        const first = codePart.indexOf(marker);
        const second = codePart.indexOf(marker, first + 3);
        if (second === -1) {
          tripleQuote = marker;
        }
        return raw;
      }

      const cleaned = codePart.replace(
        INPUT_PROMPT_CALL_RE,
        (match, _prefix, literal) => (literal.length > 2 ? "input()" : match)
      );
      return cleaned + commentPart;
    })
    .join("\n");
}

/**
 * Feature 4: Normalize indentation, trailing spaces, curly quotes & zero-width chars.
 */
export function normalizePythonFormatting(code: string): {
  code: string;
  changes: string[];
} {
  let out = code;
  const changes: string[] = [];

  if (/[\u200B\u200C\u200D\uFEFF]/.test(out)) {
    out = out.replace(/[\u200B\u200C\u200D\uFEFF]/g, "");
    changes.push("xóa ký tự ẩn");
  }

  if (/[“”‘’]/.test(out)) {
    out = out.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    changes.push("đổi ngoặc cong sang ngoặc thẳng");
  }

  let replacedTabs = false;
  let trimmedTrailing = false;

  const lines = out.split(/\r?\n/).map((line) => {
    let cur = line;
    const leadMatch = cur.match(/^([ \t]+)/);
    if (leadMatch && leadMatch[1].includes("\t")) {
      replacedTabs = true;
      const expanded = leadMatch[1].replace(/\t/g, "    ");
      cur = expanded + cur.slice(leadMatch[1].length);
    }
    const trimmed = cur.replace(/[ \t]+$/, "");
    if (trimmed !== cur) {
      trimmedTrailing = true;
    }
    return trimmed;
  });

  if (replacedTabs) changes.push("đổi Tab thành 4 dấu cách");
  if (trimmedTrailing) changes.push("xóa khoảng trắng thừa cuối dòng");

  return {
    code: lines.join("\n"),
    changes,
  };
}

/**
 * Feature 4: Fast client-side static linter tailored for Grade 10 Python.
 */
export function lintPythonLive(code: string): LiveLintDiagnostic[] {
  const diagnostics: LiveLintDiagnostic[] = [];
  const lines = code.split(/\r?\n/);

  let tripleQuote: string | null = null;
  let openParenBalance = 0;

  // Stack for matching (), [], {} across the file
  const bracketStack: { char: string; line: number; col: number }[] = [];
  const matchingOpen: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const lineNo = i + 1;

    if (tripleQuote) {
      if (raw.includes(tripleQuote)) {
        tripleQuote = null;
      }
      continue;
    }

    // Check curly quotes anywhere outside comments
    const noComment = stripLineComment(raw);
    const curlyIdx = noComment.search(/[“”‘’]/);
    if (curlyIdx !== -1) {
      diagnostics.push({
        line: lineNo,
        col: curlyIdx + 1,
        endCol: curlyIdx + 2,
        severity: "error",
        messageVi:
          "Phát hiện dấu ngoặc kép/đơn cong (“” ‘’) — Python chỉ nhận ngoặc thẳng \" hoặc '.",
        messageEn:
          "Curly quote detected — Python requires straight quotes \" or '.",
      });
    }

    // Handle triple-quoted strings starting on this line
    const tqMatch = noComment.match(/("""|''')/);
    if (tqMatch) {
      const marker = tqMatch[1];
      const first = noComment.indexOf(marker);
      const second = noComment.indexOf(marker, first + 3);
      if (second === -1) {
        tripleQuote = marker;
        continue;
      }
    }

    // Check mixed tabs/spaces and indentation multiple of 4
    const indentMatch = raw.match(/^([ \t]+)/);
    if (indentMatch && noComment.trim().length > 0 && openParenBalance === 0) {
      const indent = indentMatch[1];
      if (indent.includes("\t") && indent.includes(" ")) {
        diagnostics.push({
          line: lineNo,
          col: 1,
          endCol: indent.length + 1,
          severity: "warning",
          messageVi:
            "Đang trộn lẫn phím Tab và dấu cách ở đầu dòng. Nên bấm 'Thụt lề' để chuẩn hóa 4 dấu cách.",
          messageEn:
            "Mixed tabs and spaces in indentation. Click Format to normalize to 4 spaces.",
        });
      } else if (!indent.includes("\t") && indent.length % 4 !== 0) {
        diagnostics.push({
          line: lineNo,
          col: 1,
          endCol: indent.length + 1,
          severity: "warning",
          messageVi: `Thụt lề ${indent.length} dấu cách (khuyến nghị bội số của 4 dấu cách).`,
          messageEn: `Indentation is ${indent.length} spaces (recommended multiple of 4).`,
        });
      }
    }

    // Check unclosed single/double quote on line
    let activeQuote: string | null = null;
    let quoteStartCol = 1;
    let lineParenDelta = 0;

    for (let c = 0; c < noComment.length; c++) {
      const ch = noComment[c];
      if (activeQuote) {
        if (ch === "\\") {
          c++;
          continue;
        }
        if (ch === activeQuote) {
          activeQuote = null;
        }
        continue;
      }

      if (ch === "'" || ch === '"') {
        // Skip triple-quote markers on single line
        if (noComment.slice(c, c + 3) === ch.repeat(3)) {
          const closeIdx = noComment.indexOf(ch.repeat(3), c + 3);
          if (closeIdx !== -1) {
            c = closeIdx + 2;
            continue;
          }
        }
        activeQuote = ch;
        quoteStartCol = c + 1;
        continue;
      }

      if (ch === "(" || ch === "[" || ch === "{") {
        bracketStack.push({ char: ch, line: lineNo, col: c + 1 });
        if (ch === "(" || ch === "[" || ch === "{") lineParenDelta++;
      } else if (ch === ")" || ch === "]" || ch === "}") {
        const expected = matchingOpen[ch];
        const top = bracketStack[bracketStack.length - 1];
        if (!top || top.char !== expected) {
          diagnostics.push({
            line: lineNo,
            col: c + 1,
            endCol: c + 2,
            severity: "error",
            messageVi: `Dấu đóng ngoặc '${ch}' không khớp hoặc bị dư.`,
            messageEn: `Unmatched closing bracket '${ch}'.`,
          });
        } else {
          bracketStack.pop();
          lineParenDelta--;
        }
      }
    }

    if (activeQuote) {
      diagnostics.push({
        line: lineNo,
        col: quoteStartCol,
        endCol: noComment.length + 1,
        severity: "error",
        messageVi: `Thiếu dấu đóng ngoặc ${activeQuote} ở cuối chuỗi.`,
        messageEn: `Unclosed string literal (${activeQuote}).`,
      });
    }

    const trimmedCode = noComment.trim();
    const hadOpenParens = openParenBalance > 0;
    openParenBalance = Math.max(0, openParenBalance + lineParenDelta);

    if (!trimmedCode || hadOpenParens) continue;

    // Check Vietnamese-typo keywords (common Unikey/Telex accident)
    const masked = maskStringLiterals(noComment);
    for (const [typo, right] of Object.entries(VIET_TYPO_KEYWORDS)) {
      const idx = masked.indexOf(typo);
      if (idx !== -1) {
        diagnostics.push({
          line: lineNo,
          col: idx + 1,
          endCol: idx + typo.length + 1,
          severity: "error",
          messageVi: `Từ khóa '${typo}' có dấu tiếng Việt do bộ gõ — sửa thành '${right}'.`,
          messageEn: `Accented keyword typo '${typo}' — did you mean '${right}'?`,
        });
      }
    }

    // Check missing colon on block headers (only if line has balanced parens and doesn't end with \)
    if (
      openParenBalance === 0 &&
      BLOCK_HEADER_RE.test(trimmedCode) &&
      !trimmedCode.endsWith("\\") &&
      !trimmedCode.includes(":")
    ) {
      diagnostics.push({
        line: lineNo,
        col: Math.max(1, noComment.length),
        endCol: noComment.length + 1,
        severity: "error",
        messageVi: "Thiếu dấu hai chấm ':' ở cuối dòng điều kiện / vòng lặp / hàm.",
        messageEn: "Missing trailing colon ':' at end of block header.",
      });
    }

    // Check single '=' assignment inside if / elif / while condition
    const condMatch = maskStringLiterals(trimmedCode).match(CONDITION_HEADER_RE);
    if (condMatch) {
      const condBody = condMatch[2];
      // Look for standalone '=' (not ==, !=, <=, >=, :=)
      const eqMatch = condBody.match(/(?<![=!<>:])=(?![=])/);
      if (eqMatch && eqMatch.index !== undefined) {
        // Ignore keyword arguments inside calls like `func(x=1)` by counting parens before `=`
        let depth = 0;
        for (let k = 0; k < eqMatch.index; k++) {
          if (condBody[k] === "(") depth++;
          else if (condBody[k] === ")" && depth > 0) depth--;
        }
        if (depth === 0) {
          const colBase = noComment.indexOf(condBody);
          const col = colBase >= 0 ? colBase + eqMatch.index + 1 : 1;
          diagnostics.push({
            line: lineNo,
            col,
            endCol: col + 1,
            severity: "error",
            messageVi:
              "Trong điều kiện if/elif/while phải dùng '==' để so sánh bằng, không dùng '='.",
            messageEn:
              "Use '==' for equality comparison in conditions instead of '='.",
          });
        }
      }
    }
  }

  // Remaining unclosed opening brackets
  for (const b of bracketStack) {
    diagnostics.push({
      line: b.line,
      col: b.col,
      endCol: b.col + 1,
      severity: "error",
      messageVi: `Chưa đóng dấu ngoặc '${b.char}'.`,
      messageEn: `Unclosed opening bracket '${b.char}'.`,
    });
  }

  return diagnostics.slice(0, 12);
}
