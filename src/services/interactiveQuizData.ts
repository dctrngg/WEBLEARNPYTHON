import type { QuizQuestion } from "./quizService";

/**
 * 90 Curated Interactive Quiz Questions for Grade 10 Python (Tin học 10 - Bài 16 -> 31)
 * 9 questions per lesson module:
 *  - 3 True / False (true_false)
 *  - 3 Fill in the Blank (fill_blank)
 *  - 3 Predict the Output (predict_output)
 * Zero Firebase reads/writes — bundled statically on the client.
 */
export const INTERACTIVE_QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // BÀI 16: NGÔN NGỮ LẬP TRÌNH BẬC CAO VÀ PYTHON
  // =========================================================================
  {
    id: "iq_16_tf_1",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "true_false",
    question:
      "Trong Python, phép chia `10 / 2` trả về số nguyên `5` (kiểu `int`).",
    correctBool: false,
    explanation:
      "Sai! Phép chia `/` trong Python 3 LUÔN trả về số thực (`float`), nên `10 / 2` cho kết quả là `5.0`. Muốn lấy thương nguyên thì dùng `10 // 2`.",
  },
  {
    id: "iq_16_tf_2",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "true_false",
    question:
      "Trong Python, phần văn bản đứng sau dấu `#` trên cùng một dòng được xem là chú thích (comment) và máy tính sẽ bỏ qua khi chạy.",
    correctBool: true,
    explanation:
      "Đúng! Ký tự `#` dùng để viết chú thích giải thích mã nguồn, giúp người đọc dễ hiểu và không ảnh hưởng đến kết quả chạy chương trình.",
  },
  {
    id: "iq_16_tf_3",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "true_false",
    question:
      "Lệnh `print(2 ** 3)` trong Python sẽ in ra số `6`.",
    correctBool: false,
    explanation:
      "Sai! Toán tử `**` là phép lũy thừa, nên `2 ** 3` bằng $2^3 = 8$, không phải $2 \\times 3 = 6$.",
  },
  {
    id: "iq_16_fb_1",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "fill_blank",
    question:
      "Điền toán tử thích hợp vào chỗ trống `___` để lấy **phần dư** của phép chia 17 cho 5:",
    codeSnippet: "du = 17 ___ 5\nprint(du)  # Kết quả: 2",
    acceptedAnswers: ["%"],
    placeholder: "VD: // hoặc %",
    hint: "Toán tử chia lấy dư trong Python là ký hiệu phần trăm.",
    explanation: "Toán tử `%` trả về phần dư của phép chia nguyên: `17 % 5 == 2`.",
  },
  {
    id: "iq_16_fb_2",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "fill_blank",
    question:
      "Điền toán tử thích hợp vào chỗ trống `___` để lấy **thương nguyên** của phép chia 17 cho 5:",
    codeSnippet: "thuong = 17 ___ 5\nprint(thuong)  # Kết quả: 3",
    acceptedAnswers: ["//"],
    placeholder: "Nhập toán tử...",
    hint: "Dùng hai dấu gạch chéo liền nhau.",
    explanation: "Toán tử `//` là phép chia lấy thương nguyên: `17 // 5 == 3`.",
  },
  {
    id: "iq_16_fb_3",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "fill_blank",
    question:
      "Điền tên câu lệnh vào chỗ trống `___` để in dòng chữ `Xin chao Python` ra màn hình:",
    codeSnippet: '___("Xin chao Python")',
    acceptedAnswers: ["print"],
    placeholder: "Nhập tên hàm...",
    explanation: "Hàm `print()` dùng để xuất dữ liệu ra màn hình trong Python.",
  },
  {
    id: "iq_16_po_1",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "predict_output",
    question: "Đọc đoạn code sau và cho biết màn hình sẽ in ra kết quả gì?",
    codeSnippet: "print(2 + 3 * 4)",
    expectedOutput: "14",
    explanation:
      "Phép nhân `*` có độ ưu tiên cao hơn phép cộng `+`, nên `3 * 4 = 12`, sau đó `2 + 12 = 14`.",
  },
  {
    id: "iq_16_po_2",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "predict_output",
    question: "Đoạn code sau in ra màn hình kết quả nào?",
    codeSnippet: "print(19 // 4, 19 % 4)",
    expectedOutput: "4 3",
    explanation:
      "`19 // 4 = 4` (thương nguyên) và `19 % 4 = 3` (số dư). Hàm `print(a, b)` mặc định ngăn cách bằng 1 dấu cách → `4 3`.",
  },
  {
    id: "iq_16_po_3",
    lessonId: "bai_16",
    lessonNum: 16,
    type: "predict_output",
    question: "Đoạn code sau in ra màn hình giá trị bao nhiêu?",
    codeSnippet: "print((2 + 3) ** 2 - 5)",
    expectedOutput: "20",
    explanation:
      "Trong ngoặc tính trước: `2 + 3 = 5`; tiếp theo lũy thừa `5 ** 2 = 25`; cuối cùng `25 - 5 = 20`.",
  },

  // =========================================================================
  // BÀI 17: BIẾN VÀ LỆNH GÁN
  // =========================================================================
  {
    id: "iq_17_tf_1",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "true_false",
    question:
      "Tên biến `10a_diem` là một tên biến **hợp lệ** trong Python.",
    correctBool: false,
    explanation:
      "Sai! Tên biến trong Python không được bắt đầu bằng chữ số (`10a_diem` sẽ gây lỗi `SyntaxError`).",
  },
  {
    id: "iq_17_tf_2",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "true_false",
    question:
      "Trong Python, hai tên biến `Tong` và `tong` được hiểu là hai biến **khác nhau**.",
    correctBool: true,
    explanation:
      "Đúng! Python phân biệt chữ hoa và chữ thường (case-sensitive), nên `Tong` và `tong` là 2 biến hoàn toàn tách biệt.",
  },
  {
    id: "iq_17_tf_3",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "true_false",
    question:
      "Câu lệnh `a, b = b, a` trong Python giúp hoán đổi giá trị của hai biến `a` và `b` mà không cần biến trung gian.",
    correctBool: true,
    explanation:
      "Đúng! Python hỗ trợ gán đồng thời (tuple unpacking), nên `a, b = b, a` đổi giá trị hai biến cực kỳ gọn gàng.",
  },
  {
    id: "iq_17_fb_1",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "fill_blank",
    question:
      "Điền toán tử gán kết hợp vào chỗ trống `___` để tăng giá trị biến `x` thêm 5 đơn vị (tương đương `x = x + 5`):",
    codeSnippet: "x = 10\nx ___ 5\nprint(x)  # Kết quả: 15",
    acceptedAnswers: ["+="],
    placeholder: "VD: += hoặc -=",
    explanation: "`x += 5` là cách viết tắt của `x = x + 5`.",
  },
  {
    id: "iq_17_fb_2",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "fill_blank",
    question:
      "Điền lệnh gán đồng thời vào chỗ trống `___` để gán `a = 3` và `b = 7` trên cùng một dòng:",
    codeSnippet: "a, b = ___\nprint(a + b)  # Kết quả: 10",
    acceptedAnswers: ["3, 7", "3,7"],
    placeholder: "VD: 1, 2",
    explanation: "Cú pháp gán nhiều biến trên 1 dòng: `a, b = 3, 7`.",
  },
  {
    id: "iq_17_fb_3",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "fill_blank",
    question:
      "Điền tên hàm chuẩn vào chỗ trống `___` để kiểm tra kiểu dữ liệu của biến `x`:",
    codeSnippet: "x = 3.14\nprint(___(x))  # <class 'float'>",
    acceptedAnswers: ["type"],
    placeholder: "Nhập tên hàm...",
    explanation: "Hàm `type(x)` trả về kiểu dữ liệu của biến `x`.",
  },
  {
    id: "iq_17_po_1",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "predict_output",
    question: "Cho biết kết quả in ra màn hình của đoạn chương trình sau:",
    codeSnippet: "a = 5\nb = a + 3\na = 10\nprint(a, b)",
    expectedOutput: "10 8",
    explanation:
      "Khi gán `b = a + 3`, `a` đang là 5 nên `b = 8`. Sau đó `a` đổi thành 10 nhưng `b` không đổi → in ra `10 8`.",
  },
  {
    id: "iq_17_po_2",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "predict_output",
    question: "Đoạn code hoán đổi sau sẽ in ra gì?",
    codeSnippet: "x = 4\ny = 9\nx, y = y, x + 1\nprint(x, y)",
    expectedOutput: "9 5",
    explanation:
      "Vế phải được tính cùng lúc trước khi gán: `y = 9` và `x + 1 = 5`. Sau khi gán: `x = 9`, `y = 5` → `9 5`.",
  },
  {
    id: "iq_17_po_3",
    lessonId: "bai_17",
    lessonNum: 17,
    type: "predict_output",
    question: "Kết quả in ra màn hình là bao nhiêu?",
    codeSnippet: "s = 2\ns = s * 3\ns += 4\nprint(s)",
    expectedOutput: "10",
    explanation: "`s` bắt đầu bằng 2 → nhân 3 thành 6 → cộng thêm 4 thành `10`.",
  },

  // =========================================================================
  // BÀI 18: CÁC LỆNH VÀO RA ĐƠN GIẢN
  // =========================================================================
  {
    id: "iq_18_tf_1",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "true_false",
    question:
      "Hàm `input()` trong Python luôn trả về dữ liệu có kiểu xâu ký tự (`str`), kể cả khi người dùng nhập số `2025`.",
    correctBool: true,
    explanation:
      "Đúng! Mọi dữ liệu nhập từ `input()` đều là kiểu `str`. Muốn tính toán số học phải ép kiểu bằng `int()` hoặc `float()`.",
  },
  {
    id: "iq_18_tf_2",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "true_false",
    question:
      "Lệnh `int(\"3.5\")` trong Python sẽ tự động làm tròn và trả về số nguyên `3`.",
    correctBool: false,
    explanation:
      "Sai! `int(\"3.5\")` sẽ báo lỗi `ValueError` vì xâu `\"3.5\"` có dấu chấm thập phân. Phải dùng `int(float(\"3.5\"))` mới ra `3`.",
  },
  {
    id: "iq_18_tf_3",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "true_false",
    question:
      "Biểu thức `\"10\" + \"5\"` trong Python cho kết quả là xâu `\"105\"`.",
    correctBool: true,
    explanation:
      "Đúng! Với kiểu xâu (`str`), phép `+` thực hiện ghép nối hai xâu lại với nhau → `\"105\"`.",
  },
  {
    id: "iq_18_fb_1",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "fill_blank",
    question:
      "Điền hàm ép kiểu thích hợp vào chỗ trống `___` để nhập một **số nguyên** từ bàn phím:",
    codeSnippet: "n = ___(input())\nprint(n * 2)",
    acceptedAnswers: ["int"],
    placeholder: "Nhập tên hàm ép kiểu...",
    explanation: "Hàm `int()` chuyển xâu ký tự nhập vào thành số nguyên.",
  },
  {
    id: "iq_18_fb_2",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "fill_blank",
    question:
      "Điền hàm ép kiểu thích hợp vào chỗ trống `___` để nhập **số thực** (như điểm trung bình `8.5`):",
    codeSnippet: "diem = ___(input())\nprint(diem + 0.5)",
    acceptedAnswers: ["float"],
    placeholder: "Nhập tên hàm ép kiểu...",
    explanation: "Hàm `float()` dùng để chuyển xâu thành số thực có phần thập phân.",
  },
  {
    id: "iq_18_fb_3",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "fill_blank",
    question:
      "Điền tham số của `print()` vào chỗ trống `___` để in `A-B-C` (ngăn cách bằng dấu `-`):",
    codeSnippet: 'print("A", "B", "C", ___="-")',
    acceptedAnswers: ["sep"],
    placeholder: "Tên tham số...",
    hint: "Viết tắt của 'separator' (ký tự ngăn cách).",
    explanation: "Tham số `sep=\"-\"` quy định ký tự phân tách giữa các giá trị trong `print()`.",
  },
  {
    id: "iq_18_po_1",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "predict_output",
    question: "Giả sử người dùng nhập `4` và `5`, đoạn code sau in ra gì?",
    codeSnippet: 'a = "4"\nb = "5"\nprint(a + b)',
    expectedOutput: "45",
    explanation:
      "Vì `a` và `b` đều là xâu (`str`), phép `+` ghép hai xâu thành `45` chứ không phải `9`!",
  },
  {
    id: "iq_18_po_2",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "predict_output",
    question: "Đoạn code sau in ra màn hình kết quả gì?",
    codeSnippet: 'print("Hi", end=" ")\nprint("Python")',
    expectedOutput: "Hi Python",
    explanation:
      "Tham số `end=\" \"` thay dấu xuống dòng mặc định bằng dấu cách, nên hai lệnh `print` in trên cùng 1 dòng: `Hi Python`.",
  },
  {
    id: "iq_18_po_3",
    lessonId: "bai_18",
    lessonNum: 18,
    type: "predict_output",
    question: "Đoạn code sau in ra gì?",
    codeSnippet: 'print(int("12") + int("8"))',
    expectedOutput: "20",
    explanation:
      "`int(\"12\")` là số nguyên 12, `int(\"8\")` là số nguyên 8 → `12 + 8 = 20`.",
  },

  // =========================================================================
  // BÀI 19: CÂU LỆNH RẼ NHÁNH IF
  // =========================================================================
  {
    id: "iq_19_tf_1",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "true_false",
    question:
      "Trong Python, phép so sánh bằng nhau giữa hai giá trị được viết bằng một dấu bằng `=` (ví dụ `if x = 5:`).",
    correctBool: false,
    explanation:
      "Sai! Dấu `=` là phép gán. Phép so sánh bằng phải dùng HAI dấu bằng `==` (`if x == 5:`).",
  },
  {
    id: "iq_19_tf_2",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "true_false",
    question:
      "Biểu thức logic `not (5 > 3)` trả về giá trị `False`.",
    correctBool: true,
    explanation:
      "Đúng! Vì `5 > 3` là `True`, nên phủ định `not True` cho kết quả `False`.",
  },
  {
    id: "iq_19_tf_3",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "true_false",
    question:
      "Trong cấu trúc `if ... elif ... else`, tối đa chỉ có **một** nhánh được thực hiện trong mỗi lần chạy.",
    correctBool: true,
    explanation:
      "Đúng! Ngay khi gặp điều kiện đầu tiên đúng, Python thực thi nhánh đó và bỏ qua tất cả các nhánh `elif`/`else` phía sau.",
  },
  {
    id: "iq_19_fb_1",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "fill_blank",
    question:
      "Điền từ khóa thích hợp vào chỗ trống `___` để kiểm tra điều kiện phụ (nếu ngược lại mà điểm >= 5):",
    codeSnippet: 'if diem >= 8:\n    print("Gioi")\n___ diem >= 5:\n    print("Dat")\nelse:\n    print("Chua dat")',
    acceptedAnswers: ["elif"],
    placeholder: "Nhập từ khóa...",
    explanation: "Từ khóa `elif` (viết tắt của else if) dùng để kiểm tra thêm điều kiện nhánh tiếp theo.",
  },
  {
    id: "iq_19_fb_2",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "fill_blank",
    question:
      "Điền toán tử logic vào chỗ trống `___` để kiểm tra `n` vừa chia hết cho 2 **VÀ** vừa chia hết cho 3:",
    codeSnippet: "if n % 2 == 0 ___ n % 3 == 0:\n    print('Chia het cho 6')",
    acceptedAnswers: ["and"],
    placeholder: "and / or / not",
    explanation: "Toán tử `and` trả về `True` khi cả hai điều kiện đều đúng.",
  },
  {
    id: "iq_19_fb_3",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "fill_blank",
    question:
      "Điền phép so sánh thích hợp vào chỗ trống `___` để kiểm tra `n` là **số chẵn**:",
    codeSnippet: 'if n % 2 ___ 0:\n    print("Chan")',
    acceptedAnswers: ["=="],
    placeholder: "Nhập toán tử so sánh...",
    explanation: "Số chẵn chia cho 2 dư 0, dùng toán tử so sánh bằng `==`.",
  },
  {
    id: "iq_19_po_1",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "predict_output",
    question: "Đoạn code sau in ra màn hình chữ gì?",
    codeSnippet: 'x = 7\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")',
    expectedOutput: "B",
    explanation: "`7 > 10` sai → kiểm tra `elif 7 > 5` đúng → in ra `B` và kết thúc khối `if`.",
  },
  {
    id: "iq_19_po_2",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "predict_output",
    question: "Cho biết kết quả in ra màn hình (chú ý 2 lệnh `if` độc lập!):",
    codeSnippet: 'n = 12\nif n % 2 == 0:\n    print("Chan")\nif n % 3 == 0:\n    print("Chia 3")',
    expectedOutput: "Chan\nChia 3",
    multiline: true,
    explanation:
      "Đây là 2 câu lệnh `if` tách biệt (không phải `elif`). Số 12 thỏa mãn cả hai nên in ra 2 dòng: `Chan` và `Chia 3`.",
  },
  {
    id: "iq_19_po_3",
    lessonId: "bai_19",
    lessonNum: 19,
    type: "predict_output",
    question: "Đoạn code sau in ra kết quả nào?",
    codeSnippet: "a = 5\nb = 8\nif a < b and b != 8:\n    print(a)\nelse:\n    print(b)",
    expectedOutput: "8",
    explanation: "`a < b` đúng nhưng `b != 8` sai → phép `and` trả về `False` → chạy nhánh `else` in ra `8`.",
  },

  // =========================================================================
  // BÀI 20: CÂU LỆNH LẶP FOR
  // =========================================================================
  {
    id: "iq_20_tf_1",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "true_false",
    question:
      "Vòng lặp `for i in range(5):` sẽ cho biến `i` nhận các giá trị `1, 2, 3, 4, 5`.",
    correctBool: false,
    explanation:
      "Sai! `range(5)` bắt đầu từ `0` và dừng trước `5`, nên `i` nhận các giá trị `0, 1, 2, 3, 4`.",
  },
  {
    id: "iq_20_tf_2",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "true_false",
    question:
      "Vòng lặp `for i in range(1, 6):` lặp đúng `5` lần (với `i` từ `1` đến `5`).",
    correctBool: true,
    explanation:
      "Đúng! `range(1, 6)` sinh dãy `1, 2, 3, 4, 5` — gồm đúng 5 phần tử.",
  },
  {
    id: "iq_20_tf_3",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "true_false",
    question:
      "`range(2, 10, 2)` sinh ra dãy số chẵn `2, 4, 6, 8, 10`.",
    correctBool: false,
    explanation:
      "Sai! Giá trị dừng `10` không được bao gồm, nên `range(2, 10, 2)` chỉ sinh ra `2, 4, 6, 8`.",
  },
  {
    id: "iq_20_fb_1",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "fill_blank",
    question:
      "Điền lời gọi hàm `range(...)` vào chỗ trống `___` để vòng lặp in các số từ `1` đến `5` (bao gồm cả 5):",
    codeSnippet: "for i in ___:\n    print(i)",
    acceptedAnswers: ["range(1, 6)", "range(1,6)", "range(1, 6, 1)", "range(1,6,1)"],
    placeholder: "VD: range(a, b)",
    explanation: "Để lấy từ 1 đến 5 (gồm 5), tham số thứ hai phải là `5 + 1 = 6` → `range(1, 6)`.",
  },
  {
    id: "iq_20_fb_2",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "fill_blank",
    question:
      "Điền từ khóa thích hợp vào chỗ trống `___` để hoàn thiện cú pháp vòng lặp `for`:",
    codeSnippet: "for i ___ range(4):\n    print(i)",
    acceptedAnswers: ["in"],
    placeholder: "Nhập từ khóa...",
    explanation: "Cú pháp chuẩn của vòng lặp `for` trong Python là `for <biến> in <dãy>:`.",
  },
  {
    id: "iq_20_fb_3",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "fill_blank",
    question:
      "Điền biểu thức vào chỗ trống `___` để cộng dồn `i` vào biến tổng `s`:",
    codeSnippet: "s = 0\nfor i in range(1, 5):\n    ___\nprint(s)  # Kết quả: 10",
    acceptedAnswers: ["s += i", "s+=i", "s = s + i", "s=s+i"],
    placeholder: "VD: s = ...",
    explanation: "Mỗi vòng lặp cộng thêm `i` vào `s`: `s += i` (hoặc `s = s + i`).",
  },
  {
    id: "iq_20_po_1",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "predict_output",
    question: "Đoạn code tính tổng sau sẽ in ra số bao nhiêu?",
    codeSnippet: "s = 0\nfor i in range(1, 5):\n    s += i\nprint(s)",
    expectedOutput: "10",
    explanation: "`range(1, 5)` gồm `1, 2, 3, 4` → tổng `1 + 2 + 3 + 4 = 10`.",
  },
  {
    id: "iq_20_po_2",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "predict_output",
    question: "Đoạn code sau in ra màn hình kết quả gì?",
    codeSnippet: 'for i in range(1, 8, 2):\n    print(i, end=" ")',
    expectedOutput: "1 3 5 7",
    explanation: "`range(1, 8, 2)` bắt đầu từ 1, bước nhảy 2, dừng trước 8 → `1 3 5 7`.",
  },
  {
    id: "iq_20_po_3",
    lessonId: "bai_20",
    lessonNum: 20,
    type: "predict_output",
    question: "Đếm số lần lặp: đoạn code sau in ra giá trị bao nhiêu?",
    codeSnippet: "dem = 0\nfor i in range(1, 10):\n    if i % 3 == 0:\n        dem += 1\nprint(dem)",
    expectedOutput: "3",
    explanation: "Trong các số từ 1 đến 9, các số chia hết cho 3 là `3, 6, 9` → `dem = 3`.",
  },

  // =========================================================================
  // BÀI 21: CÂU LỆNH LẶP WHILE
  // =========================================================================
  {
    id: "iq_21_tf_1",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "true_false",
    question:
      "Nếu điều kiện của vòng lặp `while` ngay từ đầu đã là `False`, thân vòng lặp vẫn sẽ chạy ít nhất 1 lần.",
    correctBool: false,
    explanation:
      "Sai! Vòng lặp `while` kiểm tra điều kiện TRƯỚC khi chạy. Nếu điều kiện sai ngay từ đầu, thân vòng lặp chạy 0 lần.",
  },
  {
    id: "iq_21_tf_2",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "true_false",
    question:
      "Câu lệnh `break` dùng để thoát ngay lập tức khỏi vòng lặp hiện tại.",
    correctBool: true,
    explanation:
      "Đúng! Khi gặp `break`, Python dừng vòng lặp ngay và chuyển sang câu lệnh đứng sau vòng lặp.",
  },
  {
    id: "iq_21_tf_3",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "true_false",
    question:
      "Đoạn code `i = 1; while i < 5: print(i)` (không có lệnh tăng `i`) sẽ tạo thành vòng lặp vô hạn.",
    correctBool: true,
    explanation:
      "Đúng! Vì `i` luôn bằng `1 < 5`, điều kiện mãi đúng nên chương trình lặp vô tận.",
  },
  {
    id: "iq_21_fb_1",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "fill_blank",
    question:
      "Điền từ khóa thích hợp vào chỗ trống `___` để lặp chừng nào `n > 0`:",
    codeSnippet: "n = 3\n___ n > 0:\n    print(n)\n    n -= 1",
    acceptedAnswers: ["while"],
    placeholder: "Nhập từ khóa vòng lặp...",
    explanation: "Từ khóa `while` dùng cho vòng lặp với số lần chưa biết trước.",
  },
  {
    id: "iq_21_fb_2",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "fill_blank",
    question:
      "Điền câu lệnh thích hợp vào chỗ trống `___` để dừng vòng lặp ngay khi `i == 3`:",
    codeSnippet: "i = 1\nwhile i <= 5:\n    if i == 3:\n        ___\n    print(i)\n    i += 1",
    acceptedAnswers: ["break"],
    placeholder: "break hoặc continue",
    explanation: "Lệnh `break` ngắt vòng lặp ngay lập tức khi `i == 3`.",
  },
  {
    id: "iq_21_fb_3",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "fill_blank",
    question:
      "Điền câu lệnh cập nhật `n` vào chỗ trống `___` để bỏ chữ số hàng đơn vị ở mỗi bước đếm chữ số:",
    codeSnippet: "n = 1234\ndem = 0\nwhile n > 0:\n    dem += 1\n    ___\nprint(dem)  # Kết quả: 4",
    acceptedAnswers: ["n //= 10", "n//=10", "n = n // 10", "n=n//10"],
    placeholder: "VD: n = n // ...",
    explanation: "Chia nguyên cho 10 (`n //= 10`) giúp loại bỏ chữ số cuối cùng của `n` sau mỗi lần lặp.",
  },
  {
    id: "iq_21_po_1",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "predict_output",
    question: "Đoạn code `while` sau in ra kết quả gì?",
    codeSnippet: 'i = 1\nwhile i <= 4:\n    print(i, end=" ")\n    i += 1',
    expectedOutput: "1 2 3 4",
    explanation: "Biến `i` chạy lần lượt 1, 2, 3, 4 rồi tăng lên 5 thì điều kiện `i <= 4` sai và dừng → `1 2 3 4`.",
  },
  {
    id: "iq_21_po_2",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "predict_output",
    question: "Cho biết giá trị cuối cùng được in ra màn hình:",
    codeSnippet: "s = 0\nn = 1\nwhile s < 10:\n    s += n\n    n += 1\nprint(s)",
    expectedOutput: "10",
    explanation: "Lần 1: `s=1, n=2`; Lần 2: `s=3, n=3`; Lần 3: `s=6, n=4`; Lần 4: `s=10, n=5`. Khi `s=10`, điều kiện `s < 10` sai → dừng và in `10`.",
  },
  {
    id: "iq_21_po_3",
    lessonId: "bai_21",
    lessonNum: 21,
    type: "predict_output",
    question: "Đoạn code tính tổng các chữ số của `245` sau in ra bao nhiêu?",
    codeSnippet: "n = 245\ntong = 0\nwhile n > 0:\n    tong += n % 10\n    n //= 10\nprint(tong)",
    expectedOutput: "11",
    explanation: "Lần lượt tách các chữ số cuối: `5 + 4 + 2 = 11`.",
  },

  // =========================================================================
  // BÀI 22-23: KIỂU DỮ LIỆU DANH SÁCH (LIST)
  // =========================================================================
  {
    id: "iq_22_tf_1",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "true_false",
    question:
      "Với danh sách `a = [10, 20, 30]`, phần tử đầu tiên được truy cập bằng `a[1]`.",
    correctBool: false,
    explanation:
      "Sai! Chỉ số (index) của danh sách trong Python luôn bắt đầu từ `0`, nên phần tử đầu tiên là `a[0]` (`10`).",
  },
  {
    id: "iq_22_tf_2",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "true_false",
    question:
      "Với `a = [10, 20, 30, 40]`, biểu thức `a[-1]` trả về phần tử cuối cùng là `40`.",
    correctBool: true,
    explanation:
      "Đúng! Chỉ số âm `-1` luôn trỏ tới phần tử cuối cùng của danh sách.",
  },
  {
    id: "iq_22_tf_3",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "true_false",
    question:
      "Phương thức `a.append(5)` thêm phần tử `5` vào **đầu** danh sách `a`.",
    correctBool: false,
    explanation:
      "Sai! `a.append(5)` luôn thêm phần tử `5` vào **cuối** danh sách. Muốn thêm vào đầu thì dùng `a.insert(0, 5)`.",
  },
  {
    id: "iq_22_fb_1",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "fill_blank",
    question:
      "Điền tên phương thức vào chỗ trống `___` để thêm số `99` vào **cuối** danh sách `ds`:",
    codeSnippet: "ds = [1, 2, 3]\nds.___(99)\nprint(ds)  # [1, 2, 3, 99]",
    acceptedAnswers: ["append"],
    placeholder: "Nhập tên phương thức...",
    explanation: "Phương thức `.append(x)` bổ sung phần tử `x` vào cuối danh sách.",
  },
  {
    id: "iq_22_fb_2",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "fill_blank",
    question:
      "Điền tên hàm có sẵn vào chỗ trống `___` để lấy **số lượng phần tử** của danh sách `a`:",
    codeSnippet: "a = [5, 10, 15, 20]\nprint(___(a))  # Kết quả: 4",
    acceptedAnswers: ["len"],
    placeholder: "Nhập tên hàm...",
    explanation: "Hàm `len(a)` trả về độ dài (số phần tử) của danh sách `a`.",
  },
  {
    id: "iq_22_fb_3",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "fill_blank",
    question:
      "Điền tên hàm có sẵn vào chỗ trống `___` để tính **tổng** tất cả các số trong danh sách `a`:",
    codeSnippet: "a = [2, 4, 6]\nprint(___(a))  # Kết quả: 12",
    acceptedAnswers: ["sum"],
    placeholder: "Nhập tên hàm...",
    explanation: "Hàm `sum(a)` tính tổng các phần tử số trong danh sách `a`.",
  },
  {
    id: "iq_22_po_1",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "predict_output",
    question: "Đoạn code thao tác danh sách sau in ra kết quả gì?",
    codeSnippet: "a = [3, 6, 9, 12]\nprint(a[1] + a[-1])",
    expectedOutput: "18",
    explanation: "`a[1]` là `6` và `a[-1]` là `12` → `6 + 12 = 18`.",
  },
  {
    id: "iq_22_po_2",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "predict_output",
    question: "Đoạn code sau in ra danh sách nào?",
    codeSnippet: "ds = [1, 2, 3]\nds.append(4)\nds[0] = 10\nprint(ds)",
    expectedOutput: "[10, 2, 3, 4]",
    explanation: "Sau `append(4)` được `[1, 2, 3, 4]`, sau đó đổi phần tử vị trí 0 thành 10 → `[10, 2, 3, 4]`.",
  },
  {
    id: "iq_22_po_3",
    lessonId: "bai_22_23",
    lessonNum: 22,
    type: "predict_output",
    question: "Đoạn code sau in ra số bao nhiêu?",
    codeSnippet: "a = [2, 5, 8, 1, 6]\nprint(max(a) - min(a))",
    expectedOutput: "7",
    explanation: "`max(a) = 8`, `min(a) = 1` → `8 - 1 = 7`.",
  },

  // =========================================================================
  // BÀI 24-25: XÂU KÝ TỰ (STRING)
  // =========================================================================
  {
    id: "iq_24_tf_1",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "true_false",
    question:
      "Trong Python, ta có thể thay đổi trực tiếp một ký tự trong xâu bằng lệnh `s[0] = \"A\"` giống như danh sách (`list`).",
    correctBool: false,
    explanation:
      "Sai! Xâu ký tự (`str`) trong Python là kiểu **bất biến (immutable)** — gán `s[0] = \"A\"` sẽ gây lỗi `TypeError`.",
  },
  {
    id: "iq_24_tf_2",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "true_false",
    question:
      "Toán tử `in` dùng để kiểm tra một xâu con có nằm trong xâu khác không (ví dụ `\"Py\" in \"Python\"` cho kết quả `True`).",
    correctBool: true,
    explanation:
      "Đúng! `\"Py\" in \"Python\"` trả về `True` vì xâu `\"Py\"` xuất hiện trong `\"Python\"`.",
  },
  {
    id: "iq_24_tf_3",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "true_false",
    question:
      "Lệnh `\"a,b,c\".split(\",\")` trả về danh sách `['a', 'b', 'c']`.",
    correctBool: true,
    explanation:
      "Đúng! Phương thức `.split(\",\")` tách xâu theo dấu phẩy thành một danh sách các xâu con.",
  },
  {
    id: "iq_24_fb_1",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "fill_blank",
    question:
      "Điền phương thức thích hợp vào chỗ trống `___` để tách câu thành danh sách các từ:",
    codeSnippet: 's = "Hoc lap trinh Python"\ntu = s.___()\nprint(len(tu))  # Kết quả: 4',
    acceptedAnswers: ["split"],
    placeholder: "Nhập tên phương thức...",
    explanation: "Phương thức `.split()` mặc định tách xâu theo khoảng trắng thành danh sách các từ.",
  },
  {
    id: "iq_24_fb_2",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "fill_blank",
    question:
      "Điền phương thức thích hợp vào chỗ trống `___` để chuyển toàn bộ xâu `s` sang **chữ in hoa**:",
    codeSnippet: 's = "python"\nprint(s.___())  # PYTHON',
    acceptedAnswers: ["upper"],
    placeholder: "Nhập tên phương thức...",
    explanation: "Phương thức `.upper()` trả về xâu mới đã chuyển toàn bộ ký tự sang chữ hoa.",
  },
  {
    id: "iq_24_fb_3",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "fill_blank",
    question:
      "Điền phương thức thích hợp vào chỗ trống `___` để đếm số lần xuất hiện của chữ `'a'` trong xâu `s`:",
    codeSnippet: 's = "banana"\nprint(s.___("a"))  # Kết quả: 3',
    acceptedAnswers: ["count"],
    placeholder: "Nhập tên phương thức...",
    explanation: "Phương thức `.count(sub)` đếm số lần xâu con `sub` xuất hiện trong `s`.",
  },
  {
    id: "iq_24_po_1",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "predict_output",
    question: "Đoạn code cắt xâu sau in ra kết quả gì?",
    codeSnippet: 's = "Python"\nprint(s[0:3])',
    expectedOutput: "Pyt",
    explanation: "Cắt xâu `s[0:3]` lấy các ký tự tại chỉ số `0, 1, 2` (không lấy chỉ số 3) → `Pyt`.",
  },
  {
    id: "iq_24_po_2",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "predict_output",
    question: "Đoạn code sau in ra màn hình xâu nào?",
    codeSnippet: 's = "Tin hoc 10"\nprint(s.replace("10", "Python"))',
    expectedOutput: "Tin hoc Python",
    explanation: "`.replace(\"10\", \"Python\")` thay thế xâu con `\"10\"` bằng `\"Python\"` → `Tin hoc Python`.",
  },
  {
    id: "iq_24_po_3",
    lessonId: "bai_24_25",
    lessonNum: 24,
    type: "predict_output",
    question: "Đoạn code ghép xâu sau in ra kết quả gì?",
    codeSnippet: 'ds = ["2026", "05", "19"]\nprint("-".join(ds))',
    expectedOutput: "2026-05-19",
    explanation: "`\"-\".join(ds)` nối các phần tử trong danh sách lại với nhau bằng dấu `-` → `2026-05-19`.",
  },

  // =========================================================================
  // BÀI 26-28: HÀM VÀ PHẠM VI CỦA BIẾN
  // =========================================================================
  {
    id: "iq_26_tf_1",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "true_false",
    question:
      "Nếu một hàm trong Python không có câu lệnh `return`, giá trị trả về mặc định của hàm đó là `None`.",
    correctBool: true,
    explanation:
      "Đúng! Mọi hàm không có `return` (hoặc `return` trống) đều tự động trả về `None`.",
  },
  {
    id: "iq_26_tf_2",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "true_false",
    question:
      "Biến cục bộ (khai báo bên trong một hàm) có thể truy cập trực tiếp ở ngoài hàm đó.",
    correctBool: false,
    explanation:
      "Sai! Biến cục bộ chỉ tồn tại bên trong thân hàm nơi nó được tạo ra; gọi ở ngoài hàm sẽ gây lỗi `NameError`.",
  },
  {
    id: "iq_26_tf_3",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "true_false",
    question:
      "Trong Python, từ khóa `def` dùng để định nghĩa một hàm mới.",
    correctBool: true,
    explanation:
      "Đúng! Cú pháp định nghĩa hàm là `def ten_ham(tham_so):`.",
  },
  {
    id: "iq_26_fb_1",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "fill_blank",
    question:
      "Điền từ khóa thích hợp vào chỗ trống `___` để định nghĩa hàm `binh_phuong(x)`:",
    codeSnippet: "___ binh_phuong(x):\n    return x * x\nprint(binh_phuong(4))",
    acceptedAnswers: ["def"],
    placeholder: "Nhập từ khóa...",
    explanation: "Từ khóa `def` dùng để bắt đầu khai báo một hàm trong Python.",
  },
  {
    id: "iq_26_fb_2",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "fill_blank",
    question:
      "Điền từ khóa thích hợp vào chỗ trống `___` để hàm trả về tổng `a + b`:",
    codeSnippet: "def tinh_tong(a, b):\n    ___ a + b\nprint(tinh_tong(3, 7))  # 10",
    acceptedAnswers: ["return"],
    placeholder: "Nhập từ khóa...",
    explanation: "Câu lệnh `return` trả kết quả về cho nơi gọi hàm.",
  },
  {
    id: "iq_26_fb_3",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "fill_blank",
    question:
      "Điền từ khóa vào chỗ trống `___` để bên trong hàm có thể thay đổi giá trị biến toàn cục `dem`:",
    codeSnippet: "dem = 0\ndef tang():\n    ___ dem\n    dem += 1\ntang()\nprint(dem)  # 1",
    acceptedAnswers: ["global"],
    placeholder: "Nhập từ khóa...",
    explanation: "Từ khóa `global` khai báo sử dụng biến toàn cục bên trong hàm.",
  },
  {
    id: "iq_26_po_1",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "predict_output",
    question: "Đoạn chương trình có hàm sau in ra số bao nhiêu?",
    codeSnippet: "def gap_doi(n):\n    return n * 2\n\nprint(gap_doi(5) + gap_doi(3))",
    expectedOutput: "16",
    explanation: "`gap_doi(5)` trả về `10`, `gap_doi(3)` trả về `6` → `10 + 6 = 16`.",
  },
  {
    id: "iq_26_po_2",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "predict_output",
    question: "Chú ý phạm vi biến cục bộ và toàn cục — đoạn code sau in ra gì?",
    codeSnippet: "x = 10\ndef doi():\n    x = 5\ndoi()\nprint(x)",
    expectedOutput: "10",
    explanation:
      "`x = 5` trong hàm `doi()` chỉ là biến cục bộ mới (không có `global x`), nên biến toàn cục `x` vẫn giữ nguyên là `10`.",
  },
  {
    id: "iq_26_po_3",
    lessonId: "bai_26_28",
    lessonNum: 26,
    type: "predict_output",
    question: "Đoạn code sử dụng hàm với tham số mặc định sau in ra gì?",
    codeSnippet: "def tinh(a, b=2):\n    return a ** b\n\nprint(tinh(3), tinh(2, 3))",
    expectedOutput: "9 8",
    explanation: "`tinh(3)` dùng mặc định `b=2` nên `3**2 = 9`; `tinh(2, 3)` truyền `b=3` nên `2**3 = 8` → `9 8`.",
  },

  // =========================================================================
  // BÀI 29-31: NHẬN BIẾT LỖI, KIỂM THỬ VÀ GỠ LỖI
  // =========================================================================
  {
    id: "iq_29_tf_1",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "true_false",
    question:
      "Lỗi `SyntaxError` xảy ra khi chương trình chạy đến phép chia cho `0`.",
    correctBool: false,
    explanation:
      "Sai! Phép chia cho 0 gây ra lỗi ngoại lệ khi chạy là `ZeroDivisionError`. `SyntaxError` là lỗi sai cú pháp (như thiếu dấu `:`, thiếu ngoặc).",
  },
  {
    id: "iq_29_tf_2",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "true_false",
    question:
      "Lỗi logic (sai công thức tính toán) thường không làm Python dừng báo lỗi đỏ, nhưng chương trình lại in ra kết quả sai.",
    correctBool: true,
    explanation:
      "Đúng! Lỗi logic là lỗi khó phát hiện nhất vì chương trình vẫn chạy hết bình thường nhưng cho đáp án sai — cần dùng bộ test (kiểm thử) và soi biến để phát hiện.",
  },
  {
    id: "iq_29_tf_3",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "true_false",
    question:
      "Truy cập `a[3]` trên danh sách `a = [10, 20, 30]` sẽ gây ra lỗi `IndexError`.",
    correctBool: true,
    explanation:
      "Đúng! Danh sách `a` có 3 phần tử nên chỉ số hợp lệ chỉ là `0, 1, 2`. Truy cập `a[3]` vượt quá phạm vi và phát sinh `IndexError`.",
  },
  {
    id: "iq_29_fb_1",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "fill_blank",
    question:
      "Tên loại lỗi Python sẽ báo khi chia một số cho `0` (ví dụ `10 / 0`) là gì?",
    codeSnippet: "x = 10 / 0  # Lỗi: ___",
    acceptedAnswers: ["ZeroDivisionError"],
    placeholder: "VD: ...Error",
    explanation: "Chia cho 0 phát sinh ngoại lệ `ZeroDivisionError`.",
  },
  {
    id: "iq_29_fb_2",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "fill_blank",
    question:
      "Tên loại lỗi Python sẽ báo khi dùng một biến chưa từng được gán giá trị (ví dụ `print(tong)` khi chưa khai báo `tong`)?",
    codeSnippet: "print(tong)  # Lỗi: ___",
    acceptedAnswers: ["NameError"],
    placeholder: "VD: ...Error",
    explanation: "Sử dụng biến/tên hàm chưa định nghĩa gây ra lỗi `NameError`.",
  },
  {
    id: "iq_29_fb_3",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "fill_blank",
    question:
      "Đoạn code dưới đây bị lỗi `SyntaxError` vì thiếu 1 ký tự ở cuối dòng 1. Hãy điền ký tự còn thiếu đó:",
    codeSnippet: 'if x > 0 ___\n    print("Duong")',
    acceptedAnswers: [":"],
    placeholder: "Nhập ký tự thiếu...",
    explanation: "Mọi câu lệnh điều khiển (`if`, `elif`, `else`, `for`, `while`, `def`) đều phải kết thúc bằng dấu hai chấm `:`.",
  },
  {
    id: "iq_29_po_1",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "predict_output",
    question:
      "Một bạn muốn tính trung bình cộng của `a = 4` và `b = 6` nhưng quên ngoặc đơn. Đoạn code bị lỗi logic sau sẽ in ra số mấy?",
    codeSnippet: "a = 4\nb = 6\ntb = a + b / 2\nprint(tb)",
    expectedOutput: "7.0",
    explanation:
      "Do phép `/` ưu tiên hơn `+`, máy tính thực hiện `6 / 2 = 3.0`, rồi `4 + 3.0 = 7.0` (thay vì `(4 + 6) / 2 = 5.0`)!",
  },
  {
    id: "iq_29_po_2",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "predict_output",
    question:
      "Chú ý vị trí lệnh `print` nằm TRONG hay NGOÀI vòng lặp — đoạn code sau in ra gì?",
    codeSnippet: "s = 0\nfor i in range(1, 4):\n    s += i\n    print(s)",
    expectedOutput: "1\n3\n6",
    multiline: true,
    explanation:
      "Vì `print(s)` bị thụt lề vào trong `for`, nó in ra sau mỗi bước lặp: `1`, `3`, `6` (chứ không chỉ in kết quả cuối `6`).",
  },
  {
    id: "iq_29_po_3",
    lessonId: "bai_29_31",
    lessonNum: 29,
    type: "predict_output",
    question:
      "Một bạn muốn đếm số chẵn từ 1 đến 6 nhưng viết `range(1, 6)`. Đoạn code sau in ra kết quả bao nhiêu?",
    codeSnippet: "dem = 0\nfor i in range(1, 6):\n    if i % 2 == 0:\n        dem += 1\nprint(dem)",
    expectedOutput: "2",
    explanation:
      "`range(1, 6)` chỉ duyệt `1, 2, 3, 4, 5` (bỏ sót số `6`!). Trong đó chỉ có 2 số chẵn là `2` và `4` → in ra `2` (lỗi lệch 1 đơn vị / off-by-one).",
  },
];
