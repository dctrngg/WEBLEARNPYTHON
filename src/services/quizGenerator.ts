import { QuizQuestion } from "./quizService";

/**
 * 100% Client-Side Procedural Question Generator for Grade 10 Python (Bài 16 -> 31).
 * Generates fresh True/False, Fill-in-the-Blank, and Predict-the-Output questions
 * tailored to each lesson with randomized parameters and exact computed answers.
 * Zero Firebase reads/writes, zero external API calls.
 */

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateLessonPracticeSet(
  lessonId: string,
  batchSeed: number
): QuizQuestion[] {
  const tag = `gen_${lessonId}_${batchSeed}_${Date.now().toString(36)}`;

  switch (lessonId) {
    case "bai_16": {
      const a = randInt(2, 9);
      const b = randInt(2, 7);
      const c = randInt(2, 6);
      const exprVal = a + b * c;

      const x = randInt(15, 49);
      const y = randInt(3, 8);
      const q = Math.floor(x / y);
      const r = x % y;

      const wantMod = Math.random() < 0.5;
      const tfBase = randInt(2, 4);
      const tfExp = randInt(2, 3);
      const tfReal = Math.pow(tfBase, tfExp);
      const tfShown = Math.random() < 0.5 ? tfReal : tfBase * tfExp;
      const tfCorrect = tfShown === tfReal;

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 16,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code biểu thức số học sau in ra số bao nhiêu?",
          codeSnippet: `print(${a} + ${b} * ${c})`,
          expectedOutput: String(exprVal),
          explanation: `Phép nhân ưu tiên trước: \`${b} * ${c} = ${b * c}\`, sau đó cộng \`${a}\` → \`${exprVal}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 16,
          type: "predict_output",
          isGenerated: true,
          question: "Cho biết kết quả in ra màn hình của phép chia nguyên và chia dư sau:",
          codeSnippet: `print(${x} // ${y}, ${x} % ${y})`,
          expectedOutput: `${q} ${r}`,
          explanation: `\`${x} // ${y} = ${q}\` (thương nguyên) và \`${x} % ${y} = ${r}\` (số dư) → \`${q} ${r}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 16,
          type: "fill_blank",
          isGenerated: true,
          question: wantMod
            ? `Điền toán tử vào chỗ trống \`___\` để lấy **số dư** của \`${x}\` chia cho \`${y}\` (kết quả \`${r}\`):`
            : `Điền toán tử vào chỗ trống \`___\` để lấy **thương nguyên** của \`${x}\` chia cho \`${y}\` (kết quả \`${q}\`):`,
          codeSnippet: `kq = ${x} ___ ${y}\nprint(kq)  # ${wantMod ? r : q}`,
          acceptedAnswers: [wantMod ? "%" : "//"],
          placeholder: "Nhập toán tử...",
          explanation: wantMod
            ? `Toán tử \`%\` lấy phần dư: \`${x} % ${y} = ${r}\`.`
            : `Toán tử \`//\` lấy thương nguyên: \`${x} // ${y} = ${q}\`.`,
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 16,
          type: "true_false",
          isGenerated: true,
          question: `Biểu thức \`${tfBase} ** ${tfExp}\` trong Python cho kết quả bằng \`${tfShown}\`.`,
          correctBool: tfCorrect,
          explanation: `Toán tử \`**\` là phép lũy thừa: \`${tfBase} ** ${tfExp} = ${tfReal}\`.`,
        },
      ];
    }

    case "bai_17": {
      const a0 = randInt(2, 9);
      const d = randInt(2, 8);
      const a1 = randInt(10, 20);
      const bVal = a0 + d;

      const x0 = randInt(3, 9);
      const y0 = randInt(10, 19);
      const addK = randInt(1, 5);

      const step = randInt(2, 9);
      const start = randInt(5, 15);

      const badNames = ["2diem", "ho ten", "for", "10a1"];
      const goodNames = ["diem_tb", "hoTen", "tong_10a", "_dem"];
      const isGood = Math.random() < 0.5;
      const pickedName = isGood ? pick(goodNames) : pick(badNames);

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 17,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code gán biến sau in ra kết quả gì?",
          codeSnippet: `a = ${a0}\nb = a + ${d}\na = ${a1}\nprint(a, b)`,
          expectedOutput: `${a1} ${bVal}`,
          explanation: `Khi gán \`b = a + ${d}\`, \`a\` đang là \`${a0}\` nên \`b = ${bVal}\`. Sau đó \`a\` đổi thành \`${a1}\` nhưng \`b\` không đổi → \`${a1} ${bVal}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 17,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code gán đồng thời sau in ra gì?",
          codeSnippet: `x = ${x0}\ny = ${y0}\nx, y = y, x + ${addK}\nprint(x, y)`,
          expectedOutput: `${y0} ${x0 + addK}`,
          explanation: `Vế phải tính trước: \`y = ${y0}\` và \`x + ${addK} = ${x0 + addK}\` → sau khi gán in ra \`${y0} ${x0 + addK}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 17,
          type: "fill_blank",
          isGenerated: true,
          question: `Điền toán tử gán kết hợp vào \`___\` để tăng \`s\` thêm \`${step}\` đơn vị:`,
          codeSnippet: `s = ${start}\ns ___ ${step}\nprint(s)  # ${start + step}`,
          acceptedAnswers: ["+="],
          placeholder: "VD: += hoặc *=",
          explanation: `\`s += ${step}\` tương đương với \`s = s + ${step}\` → \`${start + step}\`.`,
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 17,
          type: "true_false",
          isGenerated: true,
          question: `Tên biến \`${pickedName}\` là một tên biến **hợp lệ** trong Python.`,
          correctBool: isGood,
          explanation: isGood
            ? `Đúng! \`${pickedName}\` chỉ gồm chữ cái, chữ số, dấu gạch dưới và không bắt đầu bằng số hay trùng từ khóa.`
            : `Sai! \`${pickedName}\` vi phạm quy tắc đặt tên biến (bắt đầu bằng số, chứa dấu cách hoặc trùng từ khóa Python).`,
        },
      ];
    }

    case "bai_18": {
      const n1 = randInt(1, 9);
      const n2 = randInt(1, 9);
      const sepChar = pick(["-", ":", "/", "*"]);
      const w1 = pick(["Lop", "Tin", "Py"]);
      const w2 = pick(["10A", "Hoc", "Code"]);
      const needFloat = Math.random() < 0.5;

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 18,
          type: "predict_output",
          isGenerated: true,
          question: "Chú ý kiểu dữ liệu xâu! Đoạn code sau in ra gì?",
          codeSnippet: `a = "${n1}"\nb = "${n2}"\nprint(a + b)`,
          expectedOutput: `${n1}${n2}`,
          explanation: `Vì \`a\` và \`b\` là kiểu xâu (\`str\`), dấu \`+\` nối hai xâu lại thành \`${n1}${n2}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 18,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code với tham số `sep` sau in ra gì?",
          codeSnippet: `print("${w1}", "${w2}", sep="${sepChar}")`,
          expectedOutput: `${w1}${sepChar}${w2}`,
          explanation: `Tham số \`sep="${sepChar}"\` ngăn cách hai giá trị bằng ký tự \`${sepChar}\` → \`${w1}${sepChar}${w2}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 18,
          type: "fill_blank",
          isGenerated: true,
          question: needFloat
            ? "Điền hàm ép kiểu vào `___` để nhập một **số thực** từ bàn phím:"
            : "Điền hàm ép kiểu vào `___` để nhập một **số nguyên** từ bàn phím:",
          codeSnippet: `x = ___(input())`,
          acceptedAnswers: [needFloat ? "float" : "int"],
          placeholder: "int hoặc float...",
          explanation: needFloat
            ? "Dùng `float(input())` để chuyển dữ liệu nhập sang số thực."
            : "Dùng `int(input())` để chuyển dữ liệu nhập sang số nguyên.",
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 18,
          type: "true_false",
          isGenerated: true,
          question: `Kết quả của \`int("${n1}") + int("${n2}")\` là số nguyên \`${n1 + n2}\`.`,
          correctBool: true,
          explanation: `Đúng! Sau khi ép kiểu bằng \`int()\`, hai số nguyên cộng lại bằng \`${n1 + n2}\`.`,
        },
      ];
    }

    case "bai_19": {
      const x = randInt(1, 20);
      const t1 = randInt(12, 16);
      const t2 = randInt(5, 10);
      const branchOut = x >= t1 ? "Cao" : x >= t2 ? "Trung binh" : "Thap";

      const m = randInt(4, 18);
      const divA = 2;
      const divB = 3;
      const condOut = m % divA === 0 && m % divB === 0 ? "Co" : "Khong";

      const op = pick(["and", "or"] as const);
      const p1 = x > 10;
      const p2 = x % 2 === 0;
      const tfVal = op === "and" ? p1 && p2 : p1 || p2;

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 19,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code rẽ nhánh `if / elif / else` sau in ra chuỗi nào?",
          codeSnippet: `x = ${x}\nif x >= ${t1}:\n    print("Cao")\nelif x >= ${t2}:\n    print("Trung binh")\nelse:\n    print("Thap")`,
          expectedOutput: branchOut,
          explanation: `Với \`x = ${x}\`, so sánh lần lượt với \`${t1}\` và \`${t2}\` → nhánh phù hợp in ra \`${branchOut}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 19,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code kiểm tra điều kiện kết hợp sau in ra gì?",
          codeSnippet: `m = ${m}\nif m % 2 == 0 and m % 3 == 0:\n    print("Co")\nelse:\n    print("Khong")`,
          expectedOutput: condOut,
          explanation: `\`${m} % 2 == 0\` là \`${m % 2 === 0 ? "True" : "False"}\`, \`${m} % 3 == 0\` là \`${m % 3 === 0 ? "True" : "False"}\` → in ra \`${condOut}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 19,
          type: "fill_blank",
          isGenerated: true,
          question: "Điền phép so sánh khác nhau vào `___` để kiểm tra `a` **khác** `0`:",
          codeSnippet: `if a ___ 0:\n    print(10 / a)`,
          acceptedAnswers: ["!="],
          placeholder: "Nhập toán tử so sánh...",
          explanation: "Trong Python, toán tử so sánh khác nhau là `!=`.",
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 19,
          type: "true_false",
          isGenerated: true,
          question: `Với \`x = ${x}\`, biểu thức \`(x > 10) ${op} (x % 2 == 0)\` có giá trị là \`True\`.`,
          correctBool: tfVal,
          explanation: `\`${x} > 10\` là \`${p1 ? "True" : "False"}\`, \`${x} % 2 == 0\` là \`${p2 ? "True" : "False"}\` → kết hợp bằng \`${op}\` cho kết quả \`${tfVal ? "True" : "False"}\`.`,
        },
      ];
    }

    case "bai_20": {
      const n = randInt(4, 7);
      let sum = 0;
      for (let i = 1; i <= n; i++) sum += i;

      const start = randInt(1, 3);
      const step = randInt(2, 3);
      const stop = start + step * 3 + 1;
      const seq: number[] = [];
      for (let i = start; i < stop; i += step) seq.push(i);

      const upper = randInt(5, 9);

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 20,
          type: "predict_output",
          isGenerated: true,
          question: "Vòng lặp `for` tính tổng sau in ra bao nhiêu?",
          codeSnippet: `s = 0\nfor i in range(1, ${n + 1}):\n    s += i\nprint(s)`,
          expectedOutput: String(sum),
          explanation: `\`range(1, ${n + 1})\` duyệt từ \`1\` đến \`${n}\` → tổng bằng \`${sum}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 20,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code `range` có bước nhảy sau in ra dãy số nào?",
          codeSnippet: `for i in range(${start}, ${stop}, ${step}):\n    print(i, end=" ")`,
          expectedOutput: seq.join(" "),
          explanation: `Bắt đầu từ \`${start}\`, cộng dần \`${step}\` và nhỏ hơn \`${stop}\` → \`${seq.join(" ")}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 20,
          type: "fill_blank",
          isGenerated: true,
          question: `Điền lời gọi \`range(...)\` vào \`___\` để lặp \`i\` từ \`1\` đến \`${upper}\` (gồm cả \`${upper}\`):`,
          codeSnippet: `for i in ___:\n    print(i)`,
          acceptedAnswers: [`range(1, ${upper + 1})`, `range(1,${upper + 1})`],
          placeholder: "VD: range(1, ...)",
          explanation: `Để bao gồm cả \`${upper}\`, giá trị kết thúc phải là \`${upper + 1}\` → \`range(1, ${upper + 1})\`.`,
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 20,
          type: "true_false",
          isGenerated: true,
          question: `Vòng lặp \`for i in range(${n}):\` chạy đúng \`${n}\` lần (với \`i\` từ \`0\` đến \`${n - 1}\`).`,
          correctBool: true,
          explanation: `Đúng! \`range(${n})\` gồm \`${n}\` số nguyên liên tiếp từ \`0\` đến \`${n - 1}\`.`,
        },
      ];
    }

    case "bai_21": {
      const limit = randInt(3, 5);
      const nums = Array.from({ length: limit }, (_, i) => i + 1).join(" ");

      const d1 = randInt(1, 5);
      const d2 = randInt(1, 9);
      const d3 = randInt(1, 9);
      const num3 = d1 * 100 + d2 * 10 + d3;
      const digitSum = d1 + d2 + d3;

      const initX = randInt(5, 10);

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 21,
          type: "predict_output",
          isGenerated: true,
          question: "Vòng lặp `while` sau in ra dãy số nào?",
          codeSnippet: `i = 1\nwhile i <= ${limit}:\n    print(i, end=" ")\n    i += 1`,
          expectedOutput: nums,
          explanation: `\`i\` tăng dần từ \`1\` đến \`${limit}\`, khi lên \`${limit + 1}\` thì dừng → \`${nums}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 21,
          type: "predict_output",
          isGenerated: true,
          question: `Đoạn code tách chữ số của \`${num3}\` sau in ra bao nhiêu?`,
          codeSnippet: `n = ${num3}\ntong = 0\nwhile n > 0:\n    tong += n % 10\n    n //= 10\nprint(tong)`,
          expectedOutput: String(digitSum),
          explanation: `Tổng các chữ số của \`${num3}\` là \`${d1} + ${d2} + ${d3} = ${digitSum}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 21,
          type: "fill_blank",
          isGenerated: true,
          question: "Điền câu lệnh thích hợp vào `___` để giảm `x` đi 1 sau mỗi lần lặp (tránh lặp vô hạn):",
          codeSnippet: `x = ${initX}\nwhile x > 0:\n    print(x)\n    ___`,
          acceptedAnswers: ["x -= 1", "x-=1", "x = x - 1", "x=x-1"],
          placeholder: "VD: x = x - 1",
          explanation: "Giảm `x` đi 1 (`x -= 1` hoặc `x = x - 1`) để đến lúc `x == 0` vòng lặp dừng lại.",
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 21,
          type: "true_false",
          isGenerated: true,
          question: `Với \`x = ${initX}\`, vòng lặp \`while x < 0: print(x)\` sẽ chạy 0 lần.`,
          correctBool: true,
          explanation: `Đúng! Vì \`${initX} < 0\` sai ngay từ đầu nên thân vòng lặp \`while\` không chạy lần nào.`,
        },
      ];
    }

    case "bai_22_23": {
      const arr = [
        randInt(2, 9),
        randInt(10, 19),
        randInt(1, 8),
        randInt(20, 29),
        randInt(3, 12),
      ];
      const idx = randInt(0, 3);
      const sumPair = arr[idx] + arr[arr.length - 1];
      const maxMinusMin = Math.max(...arr) - Math.min(...arr);

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 22,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code truy cập phần tử danh sách sau in ra bao nhiêu?",
          codeSnippet: `a = [${arr.join(", ")}]\nprint(a[${idx}] + a[-1])`,
          expectedOutput: String(sumPair),
          explanation: `\`a[${idx}] = ${arr[idx]}\` và phần tử cuối \`a[-1] = ${arr[arr.length - 1]}\` → tổng \`${sumPair}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 22,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code tìm hiệu số lớn nhất và nhỏ nhất sau in ra gì?",
          codeSnippet: `a = [${arr.join(", ")}]\nprint(max(a) - min(a))`,
          expectedOutput: String(maxMinusMin),
          explanation: `\`max(a) = ${Math.max(...arr)}\`, \`min(a) = ${Math.min(...arr)}\` → hiệu bằng \`${maxMinusMin}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 22,
          type: "fill_blank",
          isGenerated: true,
          question: "Điền tên phương thức vào `___` để thêm số `100` vào **cuối** danh sách `ds`:",
          codeSnippet: `ds = [${arr.slice(0, 3).join(", ")}]\nds.___(100)`,
          acceptedAnswers: ["append"],
          placeholder: "Nhập tên phương thức...",
          explanation: "Phương thức `.append(100)` thêm phần tử `100` vào cuối danh sách.",
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 22,
          type: "true_false",
          isGenerated: true,
          question: `Với \`a = [${arr.join(", ")}]\`, giá trị của \`len(a)\` là \`${arr.length}\`.`,
          correctBool: true,
          explanation: `Đúng! Danh sách \`a\` có đúng \`${arr.length}\` phần tử nên \`len(a) == ${arr.length}\`.`,
        },
      ];
    }

    case "bai_24_25": {
      const words = ["Python10", "TinHoc10", "LapTrinh", "CoCodePy"];
      const word = pick(words);
      const sStart = randInt(0, 2);
      const sEnd = randInt(sStart + 2, 6);
      const sliced = word.slice(sStart, sEnd);

      const sampleStr = pick(["banana", "abracadabra", "program", "tinhoc10"]);
      const ch = sampleStr[1];
      const countCh = sampleStr.split(ch).length - 1;

      const sub = word.slice(0, 3);

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 24,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code cắt xâu (slicing) sau in ra xâu con nào?",
          codeSnippet: `s = "${word}"\nprint(s[${sStart}:${sEnd}])`,
          expectedOutput: sliced,
          explanation: `\`s[${sStart}:${sEnd}]\` lấy các ký tự từ chỉ số \`${sStart}\` đến \`${sEnd - 1}\` của \`"${word}"\` → \`${sliced}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 24,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn code đếm ký tự sau in ra số mấy?",
          codeSnippet: `s = "${sampleStr}"\nprint(s.count("${ch}"))`,
          expectedOutput: String(countCh),
          explanation: `Ký tự \`"${ch}"\` xuất hiện đúng \`${countCh}\` lần trong xâu \`"${sampleStr}"\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 24,
          type: "fill_blank",
          isGenerated: true,
          question: "Điền tên phương thức vào `___` để chuyển toàn bộ xâu sang **chữ thường**:",
          codeSnippet: `s = "${word}"\nprint(s.___())  # ${word.toLowerCase()}`,
          acceptedAnswers: ["lower"],
          placeholder: "Nhập tên phương thức...",
          explanation: "Phương thức `.lower()` chuyển mọi chữ cái trong xâu thành chữ thường.",
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 24,
          type: "true_false",
          isGenerated: true,
          question: `Biểu thức \`"${sub}" in "${word}"\` trả về giá trị \`True\`.`,
          correctBool: true,
          explanation: `Đúng! Vì xâu con \`"${sub}"\` có nằm trong \`"${word}"\`.`,
        },
      ];
    }

    case "bai_26_28": {
      const k = randInt(2, 4);
      const c = randInt(1, 5);
      const p1 = randInt(2, 6);
      const p2 = randInt(2, 6);
      const res = (p1 * k + c) + (p2 * k + c);

      const globalX = randInt(10, 25);
      const localX = randInt(1, 9);

      return [
        {
          id: `${tag}_po1`,
          lessonId,
          lessonNum: 26,
          type: "predict_output",
          isGenerated: true,
          question: "Đoạn chương trình gọi hàm sau in ra số bao nhiêu?",
          codeSnippet: `def f(x):\n    return x * ${k} + ${c}\n\nprint(f(${p1}) + f(${p2}))`,
          expectedOutput: String(res),
          explanation: `\`f(${p1}) = ${p1 * k + c}\` và \`f(${p2}) = ${p2 * k + c}\` → tổng là \`${res}\`.`,
        },
        {
          id: `${tag}_po2`,
          lessonId,
          lessonNum: 26,
          type: "predict_output",
          isGenerated: true,
          question: "Chú ý phạm vi biến cục bộ/toàn cục — đoạn code sau in ra gì?",
          codeSnippet: `x = ${globalX}\ndef thay_doi():\n    x = ${localX}\nthay_doi()\nprint(x)`,
          expectedOutput: String(globalX),
          explanation: `\`x = ${localX}\` chỉ là biến cục bộ bên trong hàm \`thay_doi()\`, không làm thay đổi biến toàn cục \`x = ${globalX}\`.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId,
          lessonNum: 26,
          type: "fill_blank",
          isGenerated: true,
          question: "Điền từ khóa thích hợp vào `___` để hàm trả về kết quả `a * b`:",
          codeSnippet: "def dien_tich(a, b):\n    ___ a * b",
          acceptedAnswers: ["return"],
          placeholder: "Nhập từ khóa...",
          explanation: "Từ khóa `return` dùng để trả giá trị kết quả về cho nơi gọi hàm.",
        },
        {
          id: `${tag}_tf1`,
          lessonId,
          lessonNum: 26,
          type: "true_false",
          isGenerated: true,
          question: "Một hàm trong Python có thể nhận nhiều tham số, cách nhau bởi dấu phẩy `,`.",
          correctBool: true,
          explanation: "Đúng! Ví dụ `def tinh_tong(a, b, c):` nhận 3 tham số.",
        },
      ];
    }

    default: {
      // bai_29_31: Nhận biết lỗi, kiểm thử và gỡ lỗi
      const a = randInt(2, 8) * 2;
      const b = randInt(2, 6) * 2;
      const buggyAvg = (a + b / 2).toFixed(1);

      const n = randInt(5, 8);
      let evenCount = 0;
      for (let i = 1; i < n; i++) {
        if (i % 2 === 0) evenCount++;
      }

      const listLen = randInt(3, 5);
      const badIdx = listLen;

      return [
        {
          id: `${tag}_po1`,
          lessonId: "bai_29_31",
          lessonNum: 29,
          type: "predict_output",
          isGenerated: true,
          question: "Do quên dấu ngoặc đơn khi tính trung bình cộng, đoạn code lỗi logic sau in ra bao nhiêu?",
          codeSnippet: `a = ${a}\nb = ${b}\nprint(a + b / 2)`,
          expectedOutput: buggyAvg,
          explanation: `Phép chia \`${b} / 2 = ${(b / 2).toFixed(1)}\` chạy trước, rồi cộng \`${a}\` → \`${buggyAvg}\` (đáng lẽ phải viết \`(a + b) / 2\`).`,
        },
        {
          id: `${tag}_po2`,
          lessonId: "bai_29_31",
          lessonNum: 29,
          type: "predict_output",
          isGenerated: true,
          question: `Chú ý \`range(1, ${n})\` không gồm \`${n}\` — đoạn code đếm số chẵn sau in ra gì?`,
          codeSnippet: `dem = 0\nfor i in range(1, ${n}):\n    if i % 2 == 0:\n        dem += 1\nprint(dem)`,
          expectedOutput: String(evenCount),
          explanation: `\`range(1, ${n})\` duyệt từ \`1\` đến \`${n - 1}\` → có \`${evenCount}\` số chẵn.`,
        },
        {
          id: `${tag}_fb1`,
          lessonId: "bai_29_31",
          lessonNum: 29,
          type: "fill_blank",
          isGenerated: true,
          question: `Truy cập \`ds[${badIdx}]\` trên danh sách chỉ có \`${listLen}\` phần tử sẽ gây ra lỗi gì?`,
          codeSnippet: `ds = [${Array.from({ length: listLen }, (_, i) => (i + 1) * 10).join(", ")}]\nprint(ds[${badIdx}])  # Lỗi: ___`,
          acceptedAnswers: ["IndexError"],
          placeholder: "VD: ...Error",
          explanation: `Chỉ số hợp lệ của danh sách \`${listLen}\` phần tử là \`0..${listLen - 1}\`; truy cập \`ds[${badIdx}]\` gây lỗi \`IndexError\`.`,
        },
        {
          id: `${tag}_tf1`,
          lessonId: "bai_29_31",
          lessonNum: 29,
          type: "true_false",
          isGenerated: true,
          question: "Lệnh `int(\"abc\")` sẽ phát sinh lỗi `ValueError` khi chạy chương trình.",
          correctBool: true,
          explanation: "Đúng! Xâu `\"abc\"` không biểu diễn số nguyên nên `int(\"abc\")` báo lỗi `ValueError`.",
        },
      ];
    }
  }
}
