/**
 * Lightweight Line & Character Diff Utility for Failed Test Cases.
 * Helps Grade 10 students immediately spot exact differences (including invisible spaces).
 */

export interface CharDiffParts {
  prefix: string;
  diff: string;
  suffix: string;
}

export interface OutputDiffLine {
  lineNumber: number;
  status: "equal" | "changed" | "missing" | "extra";
  expected: string;
  actual: string;
  expectedParts?: CharDiffParts;
  actualParts?: CharDiffParts;
  hasWhitespaceOnlyDiff: boolean;
}

export interface OutputDiffSummary {
  lines: OutputDiffLine[];
  hasWhitespaceIssue: boolean;
  totalDiffLines: number;
}

function normalizeEol(str: string): string {
  return String(str ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

function splitCharDiff(a: string, b: string): [CharDiffParts, CharDiffParts] {
  let prefixLen = 0;
  const minLen = Math.min(a.length, b.length);
  while (prefixLen < minLen && a[prefixLen] === b[prefixLen]) {
    prefixLen++;
  }

  let suffixLen = 0;
  while (
    suffixLen < minLen - prefixLen &&
    a[a.length - 1 - suffixLen] === b[b.length - 1 - suffixLen]
  ) {
    suffixLen++;
  }

  const aParts: CharDiffParts = {
    prefix: a.slice(0, prefixLen),
    diff: a.slice(prefixLen, a.length - suffixLen),
    suffix: suffixLen > 0 ? a.slice(a.length - suffixLen) : "",
  };
  const bParts: CharDiffParts = {
    prefix: b.slice(0, prefixLen),
    diff: b.slice(prefixLen, b.length - suffixLen),
    suffix: suffixLen > 0 ? b.slice(b.length - suffixLen) : "",
  };

  return [aParts, bParts];
}

/**
 * Replaces spaces and tabs with visible glyphs (· and →) when whitespace differs.
 */
export function visualizeWhitespace(str: string): string {
  return str.replace(/ /g, "·").replace(/\t/g, "→");
}

export function computeOutputDiff(
  expectedRaw: string,
  actualRaw: string
): OutputDiffSummary {
  const expNorm = normalizeEol(expectedRaw).replace(/\n+$/, "");
  const actNorm = normalizeEol(actualRaw).replace(/\n+$/, "");

  const expLines = expNorm === "" ? [] : expNorm.split("\n");
  const actLines = actNorm === "" ? [] : actNorm.split("\n");
  const maxLines = Math.max(expLines.length, actLines.length);

  const lines: OutputDiffLine[] = [];
  let hasWhitespaceIssue = false;
  let totalDiffLines = 0;

  for (let i = 0; i < maxLines; i++) {
    const hasExp = i < expLines.length;
    const hasAct = i < actLines.length;
    const exp = hasExp ? expLines[i] : "";
    const act = hasAct ? actLines[i] : "";

    if (hasExp && hasAct) {
      if (exp === act) {
        lines.push({
          lineNumber: i + 1,
          status: "equal",
          expected: exp,
          actual: act,
          hasWhitespaceOnlyDiff: false,
        });
      } else {
        totalDiffLines++;
        const wsOnly =
          exp.replace(/[ \t]+/g, " ").trim() ===
          act.replace(/[ \t]+/g, " ").trim();
        if (wsOnly || exp.trimEnd() !== exp || act.trimEnd() !== act) {
          hasWhitespaceIssue = true;
        }
        const [expectedParts, actualParts] = splitCharDiff(exp, act);
        lines.push({
          lineNumber: i + 1,
          status: "changed",
          expected: exp,
          actual: act,
          expectedParts,
          actualParts,
          hasWhitespaceOnlyDiff: wsOnly,
        });
      }
    } else if (hasExp && !hasAct) {
      totalDiffLines++;
      lines.push({
        lineNumber: i + 1,
        status: "missing",
        expected: exp,
        actual: "",
        hasWhitespaceOnlyDiff: false,
      });
    } else {
      totalDiffLines++;
      lines.push({
        lineNumber: i + 1,
        status: "extra",
        expected: "",
        actual: act,
        hasWhitespaceOnlyDiff: false,
      });
    }
  }

  return {
    lines,
    hasWhitespaceIssue,
    totalDiffLines,
  };
}
