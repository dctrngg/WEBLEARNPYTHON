import { Assignment } from "../types/ide";

export interface ProgressiveHint {
  level: number;
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
}

const LESSON_GUIDANCE: Record<
  string,
  {
    step1Vi: string;
    step1En: string;
    step2Vi: string;
    step2En: string;
  }
> = {
  bai_16: {
    step1Vi:
      "Bài 16 chỉ dùng phép gán biến trực tiếp và lệnh print() (không dùng input()). Hãy đọc kỹ các giá trị cố định trong đề bài và gán đúng vào biến.",
    step1En:
      "Lesson 16 uses direct variable assignments and print() (no input()). Assign the fixed values from the prompt to variables first.",
    step2Vi:
      "Dùng các phép toán số học (+, -, *, /, //, %) để tính kết quả trung gian, rồi in ra từng dòng giống hệt mẫu bằng lệnh print().",
    step2En:
      "Use arithmetic operators (+, -, *, /, //, %) to compute intermediate values, then print each line matching the sample.",
  },
  bai_17: {
    step1Vi:
      "Xác định rõ từng biến cần khai báo và giá trị ban đầu được cho sẵn trong đề. Chú ý kiểu số nguyên (int) và số thực (float).",
    step1En:
      "Identify each variable and its initial value given in the prompt. Pay attention to int vs float.",
    step2Vi:
      "Viết biểu thức tính toán theo đúng thứ tự ưu tiên dấu ngoặc (), sau đó dùng print() hiển thị kết quả rõ ràng theo từng dòng.",
    step2En:
      "Write expressions with clear parentheses (), then use print() to display each required output line.",
  },
  bai_18: {
    step1Vi:
      "Dùng input() trống (không ghi chữ gợi ý bên trong ngoặc) để đọc dữ liệu. Nhớ ép kiểu bằng int(input()) cho số nguyên hoặc float(input()) cho số thực.",
    step1En:
      "Use bare input() (no prompt text inside parentheses) and convert with int(input()) or float(input()).",
    step2Vi:
      "Nếu dữ liệu có nhiều số trên cùng 1 dòng, hãy dùng: a, b = map(int, input().split()). Sau đó thực hiện tính toán và in ra bằng print().",
    step2En:
      "For multiple numbers on one line, use: a, b = map(int, input().split()). Then compute and print the result.",
  },
  bai_19: {
    step1Vi:
      "Xác định các điều kiện phân nhánh của bài toán. Dùng cấu trúc if ... : / elif ... : / else: và nhớ thụt lề 4 dấu cách (1 Tab) cho các lệnh bên trong.",
    step1En:
      "Identify the branching conditions. Use if / elif / else with a colon ':' and 4-space indentation.",
    step2Vi:
      "Kiểm tra kỹ dấu so sánh (==, !=, >=, <=) và toán tử logic (and, or, not), đặc biệt là các giá trị biên (bằng 0, bằng ngưỡng phân loại).",
    step2En:
      "Double-check comparison operators (==, !=, >=, <=), logical operators (and, or, not), and boundary values.",
  },
  bai_20: {
    step1Vi:
      "Khi biết trước số lần lặp hoặc duyệt dãy số từ a đến b, dùng vòng lặp for i in range(a, b + 1): (nhớ range() dừng trước giá trị cuối 1 đơn vị).",
    step1En:
      "Use for i in range(start, stop + 1): when the iteration range is known (remember stop is exclusive).",
    step2Vi:
      "Nếu cần tính tổng hoặc đếm, hãy khởi tạo biến tong = 0 hoặc dem = 0 TRƯỚC vòng lặp for, rồi cộng dồn bên trong vòng lặp.",
    step2En:
      "Initialize accumulators like total = 0 or count = 0 BEFORE the for loop, and update them inside.",
  },
  bai_21: {
    step1Vi:
      "Khi chưa biết trước số lần lặp (lặp đến khi thỏa điều kiện), hãy dùng vòng lặp while <điều_kiện>:.",
    step1En:
      "Use a while <condition>: loop when the number of iterations depends on a runtime condition.",
    step2Vi:
      "Luôn đảm bảo biến điều kiện thay đổi bên trong thân vòng lặp while (VD: n //= 10 hoặc i += 1) để tránh vòng lặp vô hạn.",
    step2En:
      "Make sure the loop variable changes inside the while body (e.g., n //= 10 or i += 1) to avoid an infinite loop.",
  },
  bai_22_23: {
    step1Vi:
      "Với kiểu danh sách (list), có thể nhập dãy số trên 1 dòng bằng: ds = list(map(int, input().split())). Chỉ số bắt đầu từ 0.",
    step1En:
      "Read a list of integers on one line with: arr = list(map(int, input().split())). Indices start at 0.",
    step2Vi:
      "Tận dụng các hàm có sẵn như len(), sum(), max(), min(), hoặc phương thức .append(), .sort(), và duyệt phần tử bằng for x in ds:.",
    step2En:
      "Leverage built-ins like len(), sum(), max(), min(), methods like .append()/.sort(), and iterate with for x in arr:.",
  },
  bai_24_25: {
    step1Vi:
      "Với xâu ký tự (str), em có thể duyệt từng ký tự bằng for ch in s:, lấy độ dài bằng len(s), hoặc tách từ bằng s.split().",
    step1En:
      "For strings, iterate characters with for ch in s:, get length with len(s), or split words with s.split().",
    step2Vi:
      "Nhớ các phương thức xử lý xâu hay dùng: .lower(), .upper(), .strip(), .replace(), .count(), .find() và cắt xâu s[a:b] hoặc đảo xâu s[::-1].",
    step2En:
      "Useful string methods: .lower(), .upper(), .strip(), .replace(), .count(), .find(), slicing s[a:b], and reversing s[::-1].",
  },
  bai_26_28: {
    step1Vi:
      "Định nghĩa hàm bằng từ khóa def ten_ham(tham_so): và trả kết quả về bằng câu lệnh return (tránh chỉ print bên trong nếu cần tái sử dụng kết quả).",
    step1En:
      "Define functions with def func_name(params): and return values with return.",
    step2Vi:
      "Sau khi viết xong hàm, đừng quên đọc dữ liệu đầu vào, gọi hàm với đối số tương ứng và dùng print() để in kết quả trả về.",
    step2En:
      "After defining the function, remember to read input, call the function, and print() its returned value.",
  },
  bai_29_31: {
    step1Vi:
      "Đọc kỹ từng dòng code và kiểm tra các lỗi phổ biến: cú pháp (: và ngoặc), kiểu dữ liệu (str vs int), chỉ số vượt quá len() - 1, hoặc chia cho 0.",
    step1En:
      "Read each line carefully for common bugs: syntax (: and brackets), type mismatches, out-of-range indices, or division by zero.",
    step2Vi:
      "Hãy thử dùng nút [Soi biến] (Trace) để xem giá trị biến thay đổi ở từng dòng — em sẽ phát hiện ngay dòng nào cho kết quả sai logic.",
    step2En:
      "Use the [Trace] button to step through line by line and watch where a variable diverges from the expected value.",
  },
};

/**
 * Generates 2-3 progressive, non-spoiler hints for any assignment.
 */
export function getProgressiveHints(assignment: Assignment): ProgressiveHint[] {
  // 1. If the assignment explicitly defines custom hints, use them directly
  if (assignment.hints && assignment.hints.length > 0) {
    return assignment.hints.map((h, idx) => ({
      level: idx + 1,
      titleVi: `Gợi ý bước ${idx + 1}`,
      titleEn: `Hint step ${idx + 1}`,
      contentVi: h,
      contentEn: h,
    }));
  }

  const hints: ProgressiveHint[] = [];
  const lessonGuide = assignment.lessonId
    ? LESSON_GUIDANCE[assignment.lessonId]
    : undefined;

  // Analyze input shape from first public test case
  const firstPublic = assignment.testCases.find((tc) => !tc.isHidden);
  const sampleInput = (firstPublic?.input || "").trim();
  const sampleInputLines = sampleInput ? sampleInput.split(/\r?\n/) : [];
  const sampleOutputLines = (firstPublic?.expectedOutput || "")
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);

  // Extract inline "*Gợi ý: ...*" from description if present
  const inlineHintMatch = assignment.description.match(
    /\*?\*?Gợi ý\s*:\s*([^\n*]+)\*?\*?/i
  );
  const extractedHint = inlineHintMatch ? inlineHintMatch[1].trim() : null;

  // Hint 1: Input & problem setup
  if (sampleInputLines.length === 0) {
    hints.push({
      level: 1,
      titleVi: "Bước 1: Đọc đề & chuẩn bị biến",
      titleEn: "Step 1: Setup variables",
      contentVi:
        lessonGuide?.step1Vi ||
        "Bài này không có dữ liệu nhập từ bàn phím (không cần dùng input()). Hãy khai báo đúng các biến theo đề bài và tính toán trực tiếp.",
      contentEn:
        lessonGuide?.step1En ||
        "No keyboard input is needed (do not use input()). Declare the variables directly as specified in the problem.",
    });
  } else if (sampleInputLines.length === 1) {
    const tokens = sampleInputLines[0].trim().split(/\s+/);
    const inputTipVi =
      tokens.length > 1
        ? `Dữ liệu đầu vào gồm ${tokens.length} giá trị nằm trên CÙNG 1 dòng (cách nhau bởi dấu cách). Gợi ý đọc bằng: input().split() kết hợp map(int, ...) hoặc map(float, ...).`
        : `Dữ liệu đầu vào gồm 1 dòng duy nhất. Hãy dùng input() trống (không ghi lời nhắc bên trong) và ép kiểu int() / float() nếu là số.`;
    const inputTipEn =
      tokens.length > 1
        ? `Input has ${tokens.length} space-separated values on ONE line. Read using input().split() with map(int/float, ...).`
        : `Input has 1 line. Use bare input() (no prompt text) and convert with int() or float() if numeric.`;
    hints.push({
      level: 1,
      titleVi: "Bước 1: Cách đọc dữ liệu vào (Input)",
      titleEn: "Step 1: Reading input",
      contentVi: lessonGuide ? `${inputTipVi} ${lessonGuide.step1Vi}` : inputTipVi,
      contentEn: lessonGuide ? `${inputTipEn} ${lessonGuide.step1En}` : inputTipEn,
    });
  } else {
    hints.push({
      level: 1,
      titleVi: "Bước 1: Cách đọc dữ liệu nhiều dòng",
      titleEn: "Step 1: Reading multi-line input",
      contentVi: `Dữ liệu mẫu có ${sampleInputLines.length} dòng đầu vào. Mỗi dòng tương ứng với 1 lần gọi input() (để trống trong ngoặc). ${
        lessonGuide ? lessonGuide.step1Vi : ""
      }`.trim(),
      contentEn: `Sample input has ${sampleInputLines.length} lines. Call bare input() once per line. ${
        lessonGuide ? lessonGuide.step1En : ""
      }`.trim(),
    });
  }

  // Hint 2: Core algorithm / structure
  if (extractedHint) {
    hints.push({
      level: 2,
      titleVi: "Bước 2: Hướng xử lý chính",
      titleEn: "Step 2: Core approach",
      contentVi: extractedHint,
      contentEn: lessonGuide?.step2En || extractedHint,
    });
  } else if (lessonGuide) {
    hints.push({
      level: 2,
      titleVi: "Bước 2: Cấu trúc lệnh gợi ý",
      titleEn: "Step 2: Suggested structure",
      contentVi: lessonGuide.step2Vi,
      contentEn: lessonGuide.step2En,
    });
  }

  // Hint 3: Output format & edge-case check
  const lineCountHintVi =
    sampleOutputLines.length > 1
      ? `Đáp án mẫu cần in đúng ${sampleOutputLines.length} dòng theo thứ tự.`
      : "Đáp án mẫu chỉ in ra 1 dòng kết quả.";
  const lineCountHintEn =
    sampleOutputLines.length > 1
      ? `Expected output has exactly ${sampleOutputLines.length} lines in order.`
      : "Expected output is a single line.";

  hints.push({
    level: hints.length + 1,
    titleVi: `Bước ${hints.length + 1}: Kiểm tra định dạng Output & Test ẩn`,
    titleEn: `Step ${hints.length + 1}: Verify output & hidden tests`,
    contentVi: `${lineCountHintVi} Không in thêm câu nhắc trong input(), và kiểm tra lại kết quả với các trường hợp biên (số 0, số âm, danh sách rỗng hoặc giá trị nhỏ nhất/lớn nhất).`,
    contentEn: `${lineCountHintEn} Avoid prompt text inside input(), and test edge cases (0, negative values, min/max bounds).`,
  });

  return hints;
}
