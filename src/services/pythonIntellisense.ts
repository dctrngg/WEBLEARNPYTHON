// Comprehensive Python IntelliSense, Dynamic Student Variable Scanner,
// Context-aware Completion, Signature Help & Hover Documentation

let intellisenseDisposable: { dispose: () => void }[] = [];

export interface PythonDocItem {
  label: string;
  insertText: string;
  isSnippet?: boolean;
  isCallable?: boolean;
  category: "builtin" | "keyword" | "method" | "snippet" | "module";
  signature: string;
  detailVi: string;
  detailEn: string;
  docVi: string;
  docEn: string;
  example: string;
}

const PYTHON_RESERVED_WORDS = new Set([
  "False",
  "None",
  "True",
  "and",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "finally",
  "for",
  "from",
  "global",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "nonlocal",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "try",
  "while",
  "with",
  "yield",
]);

export const PYTHON_KNOWLEDGE_BASE: PythonDocItem[] = [
  // --- BUILT-IN FUNCTIONS ---
  // Insert empty parentheses with cursor inside ($0) — never fake placeholder text!
  {
    label: "print",
    insertText: "print($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "print(*objects, sep=' ', end='\\n')",
    detailVi: "Hàm in kết quả ra màn hình Console",
    detailEn: "Print objects to the text stream",
    docVi:
      "In một hoặc nhiều biến/giá trị ra màn hình. Có thể dùng print(tong) hoặc print(a + b).",
    docEn: "Prints values to standard output.",
    example: 'print(tong)\nprint(f"Tổng = {tong}")',
  },
  {
    label: "input",
    insertText: "input($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "input(prompt='') -> str",
    detailVi: "Đọc 1 dòng dữ liệu nhập từ bàn phím (trả về chuỗi str)",
    detailEn: "Read a line from standard input (returns str)",
    docVi:
      "Tạm dừng chương trình để nhập dữ liệu từ bàn phím. Muốn tính toán số học, hãy bọc trong int(input()) hoặc float(input()).",
    docEn: "Reads a line from input and returns it as a string.",
    example: "ten = input()\ntuoi = int(input())",
  },
  {
    label: "int",
    insertText: "int($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "int(x) -> int",
    detailVi: "Chuyển chuỗi hoặc số thực sang Số nguyên (int)",
    detailEn: "Convert a number or string to an integer",
    docVi:
      "Dùng để ép kiểu dữ liệu từ input() hoặc số thực sang số nguyên để cộng trừ nhân chia.",
    docEn: "Converts a string or float to an integer.",
    example: "a = int(input())\nb = int(input())\ntong = a + b",
  },
  {
    label: "float",
    insertText: "float($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "float(x) -> float",
    detailVi: "Chuyển chuỗi hoặc số sang Số thực thập phân (float)",
    detailEn: "Convert a string or number to a floating point number",
    docVi: "Dùng để đọc các số có phần thập phân (ví dụ: 3.14, 25.5).",
    docEn: "Converts a string or integer to a floating-point number.",
    example: "c = float(input())",
  },
  {
    label: "str",
    insertText: "str($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "str(object) -> str",
    detailVi: "Chuyển số hoặc dữ liệu sang kiểu Chuỗi ký tự (str)",
    detailEn: "Convert an object to a string",
    docVi: "Biến số nguyên, số thực thành chuỗi ký tự.",
    docEn: "Returns a string version of an object.",
    example: "s = str(123)  # '123'",
  },
  {
    label: "bool",
    insertText: "bool($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "bool(x) -> bool",
    detailVi: "Chuyển giá trị sang kiểu Logic (True / False)",
    detailEn: "Convert a value to a Boolean",
    docVi: "Trả về False nếu x là 0, rỗng hoặc None; ngược lại trả về True.",
    docEn: "Returns True or False depending on truthiness.",
    example: "print(bool(1))  # True",
  },
  {
    label: "type",
    insertText: "type($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "type(object) -> type",
    detailVi: "Kiểm tra kiểu dữ liệu của biến hoặc giá trị",
    detailEn: "Return the type of an object",
    docVi: "Cho biết biến đang thuộc kiểu int, float, str, list, dict...",
    docEn: "Returns the type of the given object.",
    example: "print(type(10))  # <class 'int'>",
  },
  {
    label: "len",
    insertText: "len($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "len(s) -> int",
    detailVi: "Đếm số lượng phần tử của danh sách hoặc độ dài chuỗi",
    detailEn: "Return the number of items in a container",
    docVi: "Đếm số ký tự trong chuỗi hoặc số phần tử trong list/dict/set.",
    docEn: "Returns the length (the number of items) of an object.",
    example: "ds = [10, 20, 30]\nprint(len(ds))  # 3",
  },
  {
    label: "range",
    insertText: "range($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "range(start, stop, step)",
    detailVi: "Tạo dãy số nguyên dùng trong vòng lặp for",
    detailEn: "Generate a sequence of integers for loops",
    docVi:
      "range(n) tạo các số từ 0 đến n-1. range(1, n+1) tạo các số từ 1 đến n.",
    docEn: "Returns an immutable sequence of numbers from start to stop-1.",
    example: "for i in range(1, 6):\n    print(i)  # 1, 2, 3, 4, 5",
  },
  {
    label: "sum",
    insertText: "sum($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "sum(iterable, start=0) -> number",
    detailVi: "Tính tổng tất cả các số trong danh sách (list)",
    detailEn: "Sum all items in an iterable",
    docVi: "Cộng tất cả các số trong một danh sách.",
    docEn: "Sums the items of an iterable from left to right.",
    example: "nums = [10, 20, 30]\nprint(sum(nums))  # 60",
  },
  {
    label: "max",
    insertText: "max($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "max(a, b, ...) / max(iterable)",
    detailVi: "Tìm số lớn nhất trong danh sách hoặc giữa các biến",
    detailEn: "Return the largest item",
    docVi: "Trả về giá trị lớn nhất. Ví dụ max(a, b) hoặc max(danh_sach).",
    docEn:
      "Returns the largest item in an iterable or the largest of two or more arguments.",
    example: "print(max(a, b))",
  },
  {
    label: "min",
    insertText: "min($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "min(a, b, ...) / min(iterable)",
    detailVi: "Tìm số nhỏ nhất trong danh sách hoặc giữa các biến",
    detailEn: "Return the smallest item",
    docVi: "Trả về giá trị nhỏ nhất. Ví dụ min(a, b) hoặc min(danh_sach).",
    docEn:
      "Returns the smallest item in an iterable or the smallest of two or more arguments.",
    example: "print(min(a, b))",
  },
  {
    label: "abs",
    insertText: "abs($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "abs(x) -> number",
    detailVi: "Giá trị tuyệt đối của một số",
    detailEn: "Return the absolute value of a number",
    docVi: "Trả về giá trị không âm của số x. Ví dụ abs(-5) = 5.",
    docEn: "Returns the absolute value of a number.",
    example: "print(abs(a - b))",
  },
  {
    label: "pow",
    insertText: "pow($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "pow(base, exp) -> number",
    detailVi: "Tính lũy thừa base mũ exp",
    detailEn: "Return base to the power exp",
    docVi: "Tính lũy thừa tương đương base ** exp.",
    docEn: "Computes base raised to the power exp.",
    example: "print(pow(2, 3))  # 8",
  },
  {
    label: "round",
    insertText: "round($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "round(number, ndigits=None)",
    detailVi: "Làm tròn số thập phân đến n chữ số",
    detailEn: "Round a number to a given precision in decimal digits",
    docVi: "Làm tròn số thực. Ví dụ round(3.14159, 2) -> 3.14.",
    docEn: "Rounds a floating-point number to ndigits precision.",
    example: "print(round(3.14159, 2))  # 3.14",
  },
  {
    label: "sorted",
    insertText: "sorted($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "sorted(iterable, reverse=False) -> list",
    detailVi: "Sắp xếp danh sách tăng dần (hoặc giảm dần với reverse=True)",
    detailEn: "Return a new sorted list from the items in iterable",
    docVi: "Trả về danh sách mới đã sắp xếp.",
    docEn: "Builds a new sorted list from an iterable.",
    example: "ds_moi = sorted([5, 1, 4])  # [1, 4, 5]",
  },
  {
    label: "reversed",
    insertText: "reversed($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "reversed(seq)",
    detailVi: "Đảo ngược thứ tự một danh sách hoặc chuỗi",
    detailEn: "Return a reverse iterator",
    docVi: "Duyệt các phần tử theo thứ tự từ cuối về đầu.",
    docEn: "Returns an iterator that accesses the sequence in reverse order.",
    example: "for x in reversed([1, 2, 3]):\n    print(x)",
  },
  {
    label: "enumerate",
    insertText: "enumerate($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "enumerate(iterable, start=0)",
    detailVi: "Lấy cả vị trí (index) và giá trị (value) khi lặp danh sách",
    detailEn: "Return (index, value) pairs in a loop",
    docVi:
      "Giúp lấy đồng thời chỉ số i và giá trị phần tử trong vòng lặp for.",
    docEn: "Yields pairs containing index and value.",
    example: "for i, val in enumerate(nums):\n    print(i, val)",
  },
  {
    label: "zip",
    insertText: "zip($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "zip(iter1, iter2, ...)",
    detailVi: "Ghép song song từng cặp phần tử của nhiều danh sách",
    detailEn: "Iterate over several iterables in parallel",
    docVi: "Kết hợp từng phần tử cùng vị trí từ 2 hay nhiều danh sách.",
    docEn: "Produces tuples with items from each input iterable.",
    example: "for a, b in zip(ds1, ds2):\n    print(a, b)",
  },
  {
    label: "list",
    insertText: "list($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "list(iterable) -> list",
    detailVi: "Tạo hoặc chuyển đổi sang kiểu Danh sách (list)",
    detailEn: "Create or convert to a Python list",
    docVi: "Chuyển một chuỗi, range, hoặc map thành danh sách.",
    docEn: "Constructs a list from an iterable.",
    example: "nums = list(range(1, 5))  # [1, 2, 3, 4]",
  },
  {
    label: "tuple",
    insertText: "tuple($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "tuple(iterable) -> tuple",
    detailVi: "Tạo Bộ giá trị không thể thay đổi (tuple)",
    detailEn: "Create an immutable tuple",
    docVi: "Giống list nhưng không thể thêm/sửa/xóa phần tử sau khi tạo.",
    docEn: "Constructs an immutable tuple from an iterable.",
    example: "t = tuple([1, 2, 3])",
  },
  {
    label: "dict",
    insertText: "dict($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "dict() -> dict",
    detailVi: "Tạo Từ điển (lưu cặp khóa - giá trị)",
    detailEn: "Create a new dictionary (key-value mapping)",
    docVi: "Lưu trữ các cặp khóa - giá trị (key: value) giúp tra cứu cực nhanh.",
    docEn: "Creates a dictionary mapping keys to values.",
    example: "diem = {'An': 9, 'Bình': 10}",
  },
  {
    label: "set",
    insertText: "set($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "set(iterable) -> set",
    detailVi: "Tạo Tập hợp chứa các phần tử không trùng lặp",
    detailEn: "Create a set of unique elements",
    docVi: "Tự động loại bỏ các phần tử bị lặp lại.",
    docEn: "Build an unordered collection of unique elements.",
    example: "khong_trung = set([1, 2, 2, 3])  # {1, 2, 3}",
  },
  {
    label: "map",
    insertText: "map($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "map(function, iterable)",
    detailVi: "Áp dụng hàm lên từng phần tử (VD: map(int, input().split()))",
    detailEn: "Apply function to every item of iterable",
    docVi:
      "Thường dùng để đọc 2 hoặc nhiều số nguyên trên cùng một dòng: a, b = map(int, input().split()).",
    docEn:
      "Returns an iterator that applies function to every item of iterable.",
    example: "a, b = map(int, input().split())",
  },
  {
    label: "ord",
    insertText: "ord($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "ord(char) -> int",
    detailVi: "Lấy mã số ASCII / Unicode của 1 ký tự",
    detailEn: "Return Unicode code point of a one-character string",
    docVi: "Ví dụ ord('A') = 65, ord('a') = 97.",
    docEn: "Returns the integer representing the Unicode code point.",
    example: "print(ord('A'))  # 65",
  },
  {
    label: "chr",
    insertText: "chr($0)",
    isSnippet: true,
    isCallable: true,
    category: "builtin",
    signature: "chr(code) -> str",
    detailVi: "Chuyển mã số ASCII / Unicode thành ký tự",
    detailEn: "Return character from Unicode code point",
    docVi: "Ví dụ chr(65) = 'A'.",
    docEn: "Returns the string representing a character for the code point.",
    example: "print(chr(65))  # 'A'",
  },

  // --- COMMON METHODS (ONLY SHOWN AFTER DOT '.') ---
  {
    label: "split",
    insertText: "split($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "str.split(sep=None) -> list[str]",
    detailVi: "Tách chuỗi thành danh sách các từ theo khoảng trắng",
    detailEn: "Split a string into a list of words",
    docVi: "Nếu để trống ngoặc .split(), Python sẽ tự tách theo dấu cách.",
    docEn: "Returns a list of the words in the string.",
    example: '"10 20 30".split()  # ["10", "20", "30"]',
  },
  {
    label: "strip",
    insertText: "strip($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "str.strip(chars=None) -> str",
    detailVi: "Xóa khoảng trắng thừa ở 2 đầu chuỗi",
    detailEn: "Remove leading and trailing whitespace",
    docVi: "Giúp làm sạch dữ liệu đọc từ input().",
    docEn:
      "Returns a copy of the string with leading and trailing whitespace removed.",
    example: "s = input().strip()",
  },
  {
    label: "lower",
    insertText: "lower()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "str.lower() -> str",
    detailVi: "Chuyển toàn bộ chuỗi sang chữ thường",
    detailEn: "Convert string to lowercase",
    docVi: "Trả về chuỗi mới với tất cả ký tự là chữ in thường.",
    docEn: "Returns a lowercase copy of the string.",
    example: '"Python".lower()  # "python"',
  },
  {
    label: "upper",
    insertText: "upper()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "str.upper() -> str",
    detailVi: "Chuyển toàn bộ chuỗi sang CHỮ IN HOA",
    detailEn: "Convert string to UPPERCASE",
    docVi: "Trả về chuỗi mới với tất cả ký tự là chữ in hoa.",
    docEn: "Returns an uppercase copy of the string.",
    example: '"python".upper()  # "PYTHON"',
  },
  {
    label: "replace",
    insertText: "replace($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "str.replace(old, new) -> str",
    detailVi: "Thay thế chuỗi con cũ bằng chuỗi mới",
    detailEn: "Replace occurrences of substring old with new",
    docVi:
      "Tìm và thay thế tất cả các vị trí xuất hiện của chuỗi cũ bằng chuỗi mới.",
    docEn:
      "Returns a copy with all occurrences of substring old replaced by new.",
    example: '"a-b-c".replace("-", " ")  # "a b c"',
  },
  {
    label: "join",
    insertText: "join($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "sep.join(iterable) -> str",
    detailVi: "Nối danh sách các chuỗi lại với nhau",
    detailEn: "Concatenate any number of strings",
    docVi: "Ghép các phần tử chuỗi trong list thành 1 chuỗi duy nhất.",
    docEn: "Concatenates an iterable of strings with the separator.",
    example: '" ".join(["Xin", "chào"])  # "Xin chào"',
  },
  {
    label: "find",
    insertText: "find($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "str.find(sub) -> int",
    detailVi: "Tìm vị trí xuất hiện đầu tiên của chuỗi con (-1 nếu không có)",
    detailEn: "Return lowest index where substring is found (-1 if not found)",
    docVi: "Trả về chỉ số đầu tiên tìm thấy, hoặc -1 nếu không tìm thấy.",
    docEn: "Returns the lowest index of substring sub, or -1.",
    example: '"python".find("th")  # 2',
  },
  {
    label: "count",
    insertText: "count($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "seq.count(x) -> int",
    detailVi: "Đếm số lần xuất hiện của x trong chuỗi hoặc danh sách",
    detailEn: "Return number of occurrences of value",
    docVi: "Đếm phần tử x xuất hiện bao nhiêu lần.",
    docEn: "Counts how many times x appears.",
    example: "[1, 2, 1, 3].count(1)  # 2",
  },
  {
    label: "index",
    insertText: "index($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "seq.index(x) -> int",
    detailVi: "Trả về vị trí đầu tiên của phần tử x",
    detailEn: "Return first index of value",
    docVi: "Tìm chỉ số đầu tiên của x trong list hoặc chuỗi.",
    docEn: "Returns the first index where x appears.",
    example: "[10, 20, 30].index(20)  # 1",
  },
  {
    label: "append",
    insertText: "append($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "list.append(x) -> None",
    detailVi: "Thêm một phần tử vào cuối danh sách (list)",
    detailEn: "Append object to the end of the list",
    docVi: "Chèn thêm phần tử mới vào cuối danh sách hiện tại.",
    docEn: "Adds an item to the end of the list.",
    example: "ds = [1, 2]\nds.append(3)  # [1, 2, 3]",
  },
  {
    label: "insert",
    insertText: "insert($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "list.insert(index, x) -> None",
    detailVi: "Chèn phần tử x vào vị trí index trong danh sách",
    detailEn: "Insert object before index",
    docVi: "Chèn phần tử mới vào đúng vị trí chỉ định trong list.",
    docEn: "Inserts an item at a given position.",
    example: "ds = [1, 3]\nds.insert(1, 2)  # [1, 2, 3]",
  },
  {
    label: "remove",
    insertText: "remove($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "list.remove(x) -> None",
    detailVi: "Xóa phần tử đầu tiên có giá trị bằng x khỏi danh sách",
    detailEn: "Remove first occurrence of value",
    docVi: "Xóa phần tử x đầu tiên tìm thấy trong list.",
    docEn: "Removes the first item whose value equals x.",
    example: "ds = [1, 2, 3]\nds.remove(2)  # [1, 3]",
  },
  {
    label: "pop",
    insertText: "pop($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "list.pop(index=-1) -> item",
    detailVi: "Lấy ra và xóa phần tử cuối (hoặc tại vị trí index) của danh sách",
    detailEn: "Remove and return item at index (default last)",
    docVi: "Thường dùng trong cấu trúc Ngăn xếp (Stack).",
    docEn: "Removes and returns the last element from the list.",
    example: "stack = [10, 20]\ntop = stack.pop()  # 20",
  },
  {
    label: "sort",
    insertText: "sort($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "list.sort(reverse=False) -> None",
    detailVi: "Sắp xếp trực tiếp danh sách theo thứ tự tăng dần",
    detailEn: "Sort the list in ascending order in-place",
    docVi: "Sắp xếp trực tiếp trên list hiện tại.",
    docEn: "Sorts the list in place.",
    example: "nums = [3, 1, 2]\nnums.sort()  # [1, 2, 3]",
  },
  {
    label: "reverse",
    insertText: "reverse()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "list.reverse() -> None",
    detailVi: "Đảo ngược trực tiếp thứ tự các phần tử trong danh sách",
    detailEn: "Reverse the elements of the list in-place",
    docVi: "Đảo ngược trực tiếp trên list hiện tại.",
    docEn: "Reverses the list in place.",
    example: "nums = [1, 2, 3]\nnums.reverse()  # [3, 2, 1]",
  },
  {
    label: "items",
    insertText: "items()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "dict.items() -> (key, value)",
    detailVi: "Lấy danh sách các cặp (khóa, giá_trị) của từ điển",
    detailEn: "Return dictionary's (key, value) pairs",
    docVi: "Dùng trong vòng lặp for k, v in my_dict.items():.",
    docEn: "Returns (key, value) tuple pairs.",
    example: "for k, v in dem.items():\n    print(k, v)",
  },
  {
    label: "keys",
    insertText: "keys()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "dict.keys()",
    detailVi: "Lấy tất cả các khóa (key) của từ điển",
    detailEn: "Return dictionary's keys",
    docVi: "Trả về danh sách các khóa có trong dict.",
    docEn: "Returns a view of all keys in the dictionary.",
    example: "for k in diem.keys():\n    print(k)",
  },
  {
    label: "values",
    insertText: "values()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "dict.values()",
    detailVi: "Lấy tất cả các giá trị (value) của từ điển",
    detailEn: "Return dictionary's values",
    docVi: "Trả về danh sách các giá trị có trong dict.",
    docEn: "Returns a view of all values in the dictionary.",
    example: "print(sum(diem.values()))",
  },
  {
    label: "get",
    insertText: "get($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "dict.get(key, default=None)",
    detailVi: "Lấy giá trị từ dict theo key, nếu chưa có trả về default",
    detailEn: "Return the value for key if present, else default",
    docVi: "Giúp tránh lỗi KeyError khi tra cứu từ điển.",
    docEn: "Safely retrieves a key from a dictionary.",
    example: "so_lan = dem.get(tu, 0) + 1",
  },
  {
    label: "isdigit",
    insertText: "isdigit()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "str.isdigit() -> bool",
    detailVi: "Kiểm tra chuỗi có phải toàn chữ số không",
    detailEn: "Return True if all characters are digits",
    docVi: "Trả về True nếu tất cả ký tự trong chuỗi đều là chữ số 0-9.",
    docEn: "Checks if all characters in the string are digits.",
    example: '"123".isdigit()  # True',
  },
  {
    label: "isalpha",
    insertText: "isalpha()",
    isSnippet: false,
    isCallable: true,
    category: "method",
    signature: "str.isalpha() -> bool",
    detailVi: "Kiểm tra chuỗi có phải toàn chữ cái không",
    detailEn: "Return True if all characters are alphabetic",
    docVi: "Trả về True nếu tất cả ký tự trong chuỗi đều là chữ cái.",
    docEn: "Checks if all characters in the string are alphabetic.",
    example: '"abc".isalpha()  # True',
  },
  {
    label: "startswith",
    insertText: "startswith($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "str.startswith(prefix) -> bool",
    detailVi: "Kiểm tra chuỗi có bắt đầu bằng prefix không",
    detailEn: "Return True if string starts with prefix",
    docVi: "Trả về True/False tùy chuỗi có bắt đầu bằng chuỗi con cho trước.",
    docEn: "Checks whether the string starts with the specified prefix.",
    example: '"python".startswith("py")  # True',
  },
  {
    label: "endswith",
    insertText: "endswith($0)",
    isSnippet: true,
    isCallable: true,
    category: "method",
    signature: "str.endswith(suffix) -> bool",
    detailVi: "Kiểm tra chuỗi có kết thúc bằng suffix không",
    detailEn: "Return True if string ends with suffix",
    docVi: "Trả về True/False tùy chuỗi có kết thúc bằng chuỗi con cho trước.",
    docEn: "Checks whether the string ends with the specified suffix.",
    example: '"bai1.py".endswith(".py")  # True',
  },

  // --- KEYWORDS (Plain keywords — never overwrite with fake boilerplate!) ---
  {
    label: "if",
    insertText: "if ",
    isSnippet: false,
    category: "keyword",
    signature: "if dieu_kien:",
    detailVi: "Câu lệnh rẽ nhánh điều kiện (Nếu...)",
    detailEn: "Conditional if statement",
    docVi: "Thực hiện khối lệnh bên dưới nếu điều kiện đúng.",
    docEn: "Executes block if condition evaluates to True.",
    example: "if x > 0:\n    print('Dương')",
  },
  {
    label: "elif",
    insertText: "elif ",
    isSnippet: false,
    category: "keyword",
    signature: "elif dieu_kien:",
    detailVi: "Điều kiện phụ (Ngược lại nếu...)",
    detailEn: "Else-if conditional branch",
    docVi: "Kiểm tra điều kiện tiếp theo khi nhánh if trước đó sai.",
    docEn: "Checks another condition if previous if/elif branches were False.",
    example: "if x > 0:\n    print('+')\nelif x < 0:\n    print('-')",
  },
  {
    label: "else",
    insertText: "else:",
    isSnippet: false,
    category: "keyword",
    signature: "else:",
    detailVi: "Nhánh ngược lại khi tất cả điều kiện trên đều sai",
    detailEn: "Fallback conditional branch",
    docVi: "Thực hiện khi các điều kiện if/elif phía trên đều sai.",
    docEn: "Executes when all preceding conditions are False.",
    example: "if a > b:\n    print(a)\nelse:\n    print(b)",
  },
  {
    label: "for",
    insertText: "for ",
    isSnippet: false,
    category: "keyword",
    signature: "for i in iterable:",
    detailVi: "Vòng lặp for duyệt dãy số hoặc danh sách",
    detailEn: "For loop statement",
    docVi: "Lặp qua từng phần tử trong range(), list, hoặc chuỗi.",
    docEn: "Iterates over items of a sequence.",
    example: "for i in range(5):\n    print(i)",
  },
  {
    label: "while",
    insertText: "while ",
    isSnippet: false,
    category: "keyword",
    signature: "while dieu_kien:",
    detailVi: "Vòng lặp while (lặp khi điều kiện còn đúng)",
    detailEn: "While loop statement",
    docVi:
      "Thực hiện khối lệnh bên trong chừng nào điều kiện kiểm tra vẫn đúng.",
    docEn: "Repeats a block of code while a condition is true.",
    example: "while n > 0:\n    n -= 1",
  },
  {
    label: "def",
    insertText: "def ",
    isSnippet: false,
    category: "keyword",
    signature: "def ten_ham(tham_so):",
    detailVi: "Định nghĩa một hàm mới trong Python",
    detailEn: "Define a new Python function",
    docVi: "Tạo hàm con để tái sử dụng nhiều lần.",
    docEn: "Defines a reusable function.",
    example: "def tinh_tong(a, b):\n    return a + b",
  },
  {
    label: "return",
    insertText: "return ",
    isSnippet: false,
    category: "keyword",
    signature: "return gia_tri",
    detailVi: "Trả kết quả về từ trong hàm",
    detailEn: "Return a value from a function",
    docVi: "Kết thúc hàm và trả về giá trị cho nơi gọi hàm.",
    docEn: "Exits a function and optionally passes back a value.",
    example: "def binh_phuong(x):\n    return x * x",
  },
  {
    label: "break",
    insertText: "break",
    isSnippet: false,
    category: "keyword",
    signature: "break",
    detailVi: "Thoát ngay lập tức khỏi vòng lặp hiện tại",
    detailEn: "Exit the nearest enclosing loop",
    docVi: "Dừng vòng lặp for/while ngay khi gặp lệnh break.",
    docEn: "Terminates the current loop immediately.",
    example: "if x == 0:\n    break",
  },
  {
    label: "continue",
    insertText: "continue",
    isSnippet: false,
    category: "keyword",
    signature: "continue",
    detailVi: "Bỏ qua lượt lặp hiện tại, sang lượt tiếp theo",
    detailEn: "Skip to next iteration of loop",
    docVi: "Bỏ qua phần code còn lại trong lượt lặp này và sang lượt kế tiếp.",
    docEn: "Continues with the next cycle of the nearest enclosing loop.",
    example: "if x < 0:\n    continue",
  },
  {
    label: "pass",
    insertText: "pass",
    isSnippet: false,
    category: "keyword",
    signature: "pass",
    detailVi: "Lệnh rỗng (không làm gì cả)",
    detailEn: "Null operation placeholder",
    docVi: "Dùng làm chỗ giữ vị trí cho khối lệnh chưa viết xong.",
    docEn: "Does nothing; used when a statement is syntactically required.",
    example: "if x > 0:\n    pass",
  },
  {
    label: "import",
    insertText: "import ",
    isSnippet: false,
    category: "keyword",
    signature: "import ten_thu_vien",
    detailVi: "Nạp thư viện vào chương trình (VD: import math)",
    detailEn: "Import a module",
    docVi: "Cho phép sử dụng các hàm trong thư viện chuẩn của Python.",
    docEn: "Imports a Python module.",
    example: "import math\nprint(math.sqrt(16))",
  },
  {
    label: "from",
    insertText: "from ",
    isSnippet: false,
    category: "keyword",
    signature: "from thu_vien import ham",
    detailVi: "Nạp hàm cụ thể từ thư viện",
    detailEn: "Import specific symbols from a module",
    docVi: "Ví dụ: from math import sqrt, gcd.",
    docEn: "Imports specific attributes from a module.",
    example: "from math import sqrt\nprint(sqrt(25))",
  },
  {
    label: "True",
    insertText: "True",
    isSnippet: false,
    category: "keyword",
    signature: "True",
    detailVi: "Giá trị logic Đúng",
    detailEn: "Boolean True constant",
    docVi: "Hằng số logic đại diện cho giá trị Đúng.",
    docEn: "Boolean constant representing truth.",
    example: "is_valid = True",
  },
  {
    label: "False",
    insertText: "False",
    isSnippet: false,
    category: "keyword",
    signature: "False",
    detailVi: "Giá trị logic Sai",
    detailEn: "Boolean False constant",
    docVi: "Hằng số logic đại diện cho giá trị Sai.",
    docEn: "Boolean constant representing falsehood.",
    example: "found = False",
  },
  {
    label: "None",
    insertText: "None",
    isSnippet: false,
    category: "keyword",
    signature: "None",
    detailVi: "Giá trị rỗng / không có dữ liệu",
    detailEn: "Null / absence of value",
    docVi: "Đại diện cho việc không có giá trị.",
    docEn: "Sole value of NoneType, representing absence of a value.",
    example: "ket_qua = None",
  },
  {
    label: "and",
    insertText: "and ",
    isSnippet: false,
    category: "keyword",
    signature: "a and b",
    detailVi: "Toán tử logic VÀ (đúng khi cả hai đều đúng)",
    detailEn: "Logical AND operator",
    docVi: "Kết hợp hai điều kiện: đúng chỉ khi cả hai cùng đúng.",
    docEn: "Returns True if both operands are truthy.",
    example: "if a > 0 and b > 0:\n    print('Cả hai dương')",
  },
  {
    label: "or",
    insertText: "or ",
    isSnippet: false,
    category: "keyword",
    signature: "a or b",
    detailVi: "Toán tử logic HOẶC (đúng khi ít nhất một vế đúng)",
    detailEn: "Logical OR operator",
    docVi: "Kết hợp hai điều kiện: đúng khi ít nhất một điều kiện đúng.",
    docEn: "Returns True if at least one operand is truthy.",
    example: "if a == 0 or b == 0:\n    print('Có số 0')",
  },
  {
    label: "not",
    insertText: "not ",
    isSnippet: false,
    category: "keyword",
    signature: "not a",
    detailVi: "Toán tử logic PHỦ ĐỊNH",
    detailEn: "Logical NOT operator",
    docVi: "Đảo ngược giá trị đúng/sai của điều kiện.",
    docEn: "Inverts the truth value of an expression.",
    example: "if not found:\n    print('Không thấy')",
  },
  {
    label: "in",
    insertText: "in ",
    isSnippet: false,
    category: "keyword",
    signature: "x in container",
    detailVi: "Kiểm tra phần tử có nằm trong danh sách/chuỗi hay không",
    detailEn: "Membership test / loop operator",
    docVi: "Dùng trong vòng lặp for hoặc kiểm tra tồn tại.",
    docEn: "Tests membership or iterates in a for loop.",
    example: "if 'a' in s:\n    print('Có chữ a')",
  },

  // --- EXPLICIT SNIPPETS (Opt-in templates with distinct labels) ---
  {
    label: "print_fstring",
    insertText: 'print(f"${1:Kết quả}: {${2:x}}")',
    isSnippet: true,
    category: "snippet",
    signature: 'print(f"...{biến}...")',
    detailVi: "Mẫu in chuỗi kèm giá trị biến (f-string)",
    detailEn: "Print formatted f-string snippet",
    docVi: "Chèn nhanh lệnh print sử dụng f-string để ghép biến vào chuỗi.",
    docEn: "Quickly print variables inside a formatted string.",
    example: 'a = 10\nb = 5\nprint(f"Tổng là: {a + b}")',
  },
  {
    label: "map_int_input",
    insertText: "map(int, input().split())",
    isSnippet: false,
    category: "snippet",
    signature: "a, b = map(int, input().split())",
    detailVi: "Mẫu đọc nhiều số nguyên trên cùng 1 dòng",
    detailEn: "Read multiple integers from one line",
    docVi: "Tách 1 dòng gồm nhiều số nguyên cách nhau bởi dấu cách.",
    docEn: "Reads space-separated integers from a single input line.",
    example: "a, b = map(int, input().split())",
  },
  {
    label: "for_range",
    insertText: "for ${1:i} in range(${2:n}):\n    $0",
    isSnippet: true,
    category: "snippet",
    signature: "for i in range(n):",
    detailVi: "Mẫu vòng lặp for chạy từ 0 đến n - 1",
    detailEn: "For loop over range(n) snippet",
    docVi: "Cấu trúc vòng lặp lặp lại n lần với biến chạy i từ 0 đến n-1.",
    docEn: "Standard Python for-loop iterating over a range.",
    example: "for i in range(5):\n    print(i)",
  },
  {
    label: "for_in",
    insertText: "for ${1:x} in ${2:ds}:\n    $0",
    isSnippet: true,
    category: "snippet",
    signature: "for x in ds:",
    detailVi: "Mẫu vòng lặp for duyệt từng phần tử trong danh sách",
    detailEn: "For-each loop over list or string",
    docVi: "Duyệt trực tiếp qua từng phần tử có trong danh sách hoặc chuỗi.",
    docEn: "Iterates directly over items of a sequence.",
    example: "for x in [10, 20, 30]:\n    print(x)",
  },
  {
    label: "if_else",
    insertText: "if ${1:dieu_kien}:\n    ${2:pass}\nelse:\n    $0",
    isSnippet: true,
    category: "snippet",
    signature: "if ...: ... else: ...",
    detailVi: "Mẫu câu lệnh điều kiện if - else",
    detailEn: "If-Else conditional block",
    docVi: "Kiểm tra điều kiện đúng/sai để thực hiện nhánh lệnh tương ứng.",
    docEn: "Conditional branching statement.",
    example: "if a > b:\n    print(a)\nelse:\n    print(b)",
  },

  // --- MODULES ---
  {
    label: "math",
    insertText: "math",
    isSnippet: false,
    category: "module",
    signature: "import math",
    detailVi: "Thư viện toán học (sqrt, gcd, pi, floor, ceil...)",
    detailEn: "Standard math module",
    docVi: "Cung cấp các hàm toán học: math.sqrt(), math.gcd(), math.pi...",
    docEn: "Provides mathematical functions like sqrt, gcd, floor, ceil.",
    example: "import math\nprint(math.sqrt(16))",
  },
  {
    label: "Counter",
    insertText: "Counter($0)",
    isSnippet: true,
    isCallable: true,
    category: "module",
    signature: "Counter(iterable)  # from collections import Counter",
    detailVi: "Công cụ đếm số lần xuất hiện của các phần tử",
    detailEn: "Count hashable objects from collections module",
    docVi:
      "Tự động đếm số lần xuất hiện của mỗi phần tử. Cần thêm: from collections import Counter.",
    docEn: "Dict subclass for counting hashable objects.",
    example: "from collections import Counter\nc = Counter(['a', 'b', 'a'])",
  },
];

interface ExtractedStudentSymbol {
  name: string;
  kind: "variable" | "function" | "parameter";
  line: number;
  preview: string;
  params?: string;
}

/**
 * Checks whether the cursor position on the current line is inside a comment (#...)
 * or inside a regular string literal ("..." or '...').
 * Allows completion inside f-string interpolation braces `{...}`.
 */
function isInsideCommentOrPlainString(linePrefix: string): boolean {
  let inSingle = false;
  let inDouble = false;
  let isFString = false;
  let braceDepth = 0;

  for (let i = 0; i < linePrefix.length; i++) {
    const ch = linePrefix[i];

    if (inSingle || inDouble) {
      if (ch === "\\") {
        i++; // skip escaped character
        continue;
      }
      if (isFString) {
        if (ch === "{") {
          if (linePrefix[i + 1] === "{") {
            i++;
          } else {
            braceDepth++;
          }
          continue;
        }
        if (ch === "}" && braceDepth > 0) {
          braceDepth--;
          continue;
        }
      }
      if (braceDepth === 0) {
        if (inSingle && ch === "'") {
          inSingle = false;
          isFString = false;
        } else if (inDouble && ch === '"') {
          inDouble = false;
          isFString = false;
        }
      }
    } else {
      if (ch === "#") {
        return true; // Rest of line is a comment
      }
      if (ch === "'" || ch === '"') {
        // Check for f-string prefix (f, F, rf, fr, etc.)
        const prev = i > 0 ? linePrefix[i - 1] : "";
        const prev2 = i > 1 ? linePrefix[i - 2] : "";
        isFString =
          prev === "f" ||
          prev === "F" ||
          ((prev === "r" || prev === "R") &&
            (prev2 === "f" || prev2 === "F"));
        if (ch === "'") inSingle = true;
        else inDouble = true;
        braceDepth = 0;
      }
    }
  }

  if (inSingle || inDouble) {
    // Inside string: only allow completion when inside f-string {...} expression
    return !(isFString && braceDepth > 0);
  }
  return false;
}

/**
 * Strips comments and string contents from a single line of Python code
 * so symbol extraction never mistakes words inside strings/comments for variables.
 */
function stripCommentsFromLine(rawLine: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < rawLine.length; i++) {
    const ch = rawLine[i];
    if (inSingle || inDouble) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (inSingle && ch === "'") inSingle = false;
      else if (inDouble && ch === '"') inDouble = false;
    } else {
      if (ch === "#") {
        return rawLine.slice(0, i);
      }
      if (ch === "'") inSingle = true;
      else if (ch === '"') inDouble = true;
    }
  }
  return rawLine;
}

/**
 * Scans the student's Python code in real time to extract real variables
 * (assignments, for-loops, imports) and user-defined functions/parameters.
 */
function extractStudentSymbols(
  code: string,
  currentLineNumber: number,
  currentWord: string
): ExtractedStudentSymbol[] {
  const lines = code.split(/\r?\n/);
  const symbolsMap = new Map<string, ExtractedStudentSymbol>();

  lines.forEach((rawLine, index) => {
    const lineNum = index + 1;
    const line = stripCommentsFromLine(rawLine).trim();
    if (!line) return;

    // 1. Match variable assignments: e.g. "so_gio = ...", "a, b = 10, 20", "tong += x"
    const assignMatch = line.match(
      /^([a-zA-Z_][a-zA-Z0-9_]*(?:\s*,\s*[a-zA-Z_][a-zA-Z0-9_]*)*)\s*(?::[^=]+)?(?:\+|-|\*|\/|\/\/|%|&|\||\^)?=\s*(.+)$/
    );
    if (
      assignMatch &&
      !line.startsWith("if ") &&
      !line.startsWith("elif ") &&
      !line.startsWith("while ") &&
      !line.startsWith("return ") &&
      !line.includes("==")
    ) {
      const lhsVars = assignMatch[1].split(",").map((s) => s.trim());
      const rhsPreview = assignMatch[2].trim();

      lhsVars.forEach((vName) => {
        if (
          vName &&
          /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(vName) &&
          !PYTHON_RESERVED_WORDS.has(vName)
        ) {
          if (lineNum === currentLineNumber && !symbolsMap.has(vName)) {
            return;
          }
          symbolsMap.set(vName, {
            name: vName,
            kind: "variable",
            line: lineNum,
            preview: `${vName} = ${rhsPreview.slice(0, 35)}`,
          });
        }
      });
    }

    // 2. Match for-loop variables: e.g. "for i in range(n):"
    const forMatch = line.match(
      /^for\s+([a-zA-Z_][a-zA-Z0-9_]*(?:\s*,\s*[a-zA-Z_][a-zA-Z0-9_]*)*)\s+in\s+(.+):/
    );
    if (forMatch) {
      const loopVars = forMatch[1].split(",").map((s) => s.trim());
      loopVars.forEach((vName) => {
        if (
          vName &&
          vName !== "_" &&
          /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(vName) &&
          !PYTHON_RESERVED_WORDS.has(vName)
        ) {
          symbolsMap.set(vName, {
            name: vName,
            kind: "variable",
            line: lineNum,
            preview: `for ${vName} in ${forMatch[2]}`,
          });
        }
      });
    }

    // 3. Match function definitions & parameters: e.g. "def solve(nums, target):"
    const defMatch = line.match(
      /^def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/
    );
    if (defMatch) {
      const fnName = defMatch[1];
      const rawParams = defMatch[2];
      symbolsMap.set(fnName, {
        name: fnName,
        kind: "function",
        line: lineNum,
        preview: `def ${fnName}(${rawParams})`,
        params: rawParams,
      });

      rawParams.split(",").forEach((paramChunk) => {
        const cleanParam = paramChunk
          .replace(/^\*+/, "")
          .split(":")[0]
          .split("=")[0]
          .trim();
        if (
          cleanParam &&
          cleanParam !== "self" &&
          /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(cleanParam) &&
          !PYTHON_RESERVED_WORDS.has(cleanParam)
        ) {
          symbolsMap.set(cleanParam, {
            name: cleanParam,
            kind: "parameter",
            line: lineNum,
            preview: `Tham số hàm ${fnName}()`,
          });
        }
      });
    }

    // 4. Match imported names: e.g. "import math", "import math as m", "from math import sqrt, gcd"
    const importMatch = line.match(/^import\s+(.+)$/);
    if (importMatch) {
      importMatch[1].split(",").forEach((part) => {
        const aliasMatch = part.trim().match(/^[\w.]+\s+as\s+([a-zA-Z_]\w*)$/);
        const name = aliasMatch ? aliasMatch[1] : part.trim().split(".")[0];
        if (name && /^[a-zA-Z_]\w*$/.test(name) && !PYTHON_RESERVED_WORDS.has(name)) {
          symbolsMap.set(name, {
            name,
            kind: "variable",
            line: lineNum,
            preview: line,
          });
        }
      });
    }

    const fromImportMatch = line.match(/^from\s+[\w.]+\s+import\s+(.+)$/);
    if (fromImportMatch) {
      fromImportMatch[1].split(",").forEach((part) => {
        const aliasMatch = part.trim().match(/^(\w+)\s+as\s+([a-zA-Z_]\w*)$/);
        const name = aliasMatch ? aliasMatch[2] : part.trim();
        if (name && /^[a-zA-Z_]\w*$/.test(name) && !PYTHON_RESERVED_WORDS.has(name)) {
          symbolsMap.set(name, {
            name,
            kind: "function",
            line: lineNum,
            preview: line,
          });
        }
      });
    }
  });

  // Never suggest the incomplete identifier currently being typed on the active line
  if (currentWord) {
    const existing = symbolsMap.get(currentWord);
    if (existing && existing.line === currentLineNumber) {
      symbolsMap.delete(currentWord);
    }
  }

  return Array.from(symbolsMap.values());
}

/**
 * Parses active function call and active parameter index before cursor for Signature Help.
 */
function findActiveCall(
  lineUntilPos: string
): { fnName: string; activeParameter: number } | null {
  let depth = 0;
  let commaCount = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = lineUntilPos.length - 1; i >= 0; i--) {
    const ch = lineUntilPos[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;

    if (ch === ")" || ch === "]" || ch === "}") {
      depth++;
    } else if (ch === "[" || ch === "{") {
      if (depth > 0) depth--;
    } else if (ch === "(") {
      if (depth === 0) {
        const beforeParen = lineUntilPos.slice(0, i);
        const fnMatch = beforeParen.match(/([a-zA-Z_][a-zA-Z0-9_]*)\s*$/);
        if (!fnMatch) return null;
        return { fnName: fnMatch[1], activeParameter: commaCount };
      }
      depth--;
    } else if (ch === "," && depth === 0) {
      commaCount++;
    }
  }

  return null;
}

function parseSignatureParameters(signature: string): { label: string }[] {
  const match = signature.match(/\(([^)]*)\)/);
  if (!match || !match[1].trim()) return [];
  return match[1]
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((label) => ({ label }));
}

export function registerPythonIntellisense(
  monaco: any,
  lang: "vi" | "en" = "vi"
) {
  intellisenseDisposable.forEach((d) => d.dispose());
  intellisenseDisposable = [];

  // 1. Completion Item Provider
  // Only trigger automatically on "." (method access). Typing words triggers via quickSuggestions.
  // Do NOT trigger on "(" or "," — those belong to Signature Help!
  const completionProvider = monaco.languages.registerCompletionItemProvider(
    "python",
    {
      triggerCharacters: ["."],
      provideCompletionItems: (model: any, position: any) => {
        const lineContent: string = model.getLineContent(position.lineNumber);
        const linePrefix = lineContent.slice(0, position.column - 1);

        // Do not annoy student with code suggestions inside comments or plain strings
        if (isInsideCommentOrPlainString(linePrefix)) {
          return { suggestions: [] };
        }

        const word = model.getWordUntilPosition(position);
        const beforeWord = lineContent.slice(0, word.startColumn - 1);
        const afterWord = lineContent.slice(word.endColumn - 1);
        const isDotAccess = beforeWord.trimEnd().endsWith(".");
        const hasParenAfter = afterWord.trimStart().startsWith("(");

        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const suggestions: any[] = [];

        // A. Student's Own Variables & Functions from Current Code
        if (!isDotAccess) {
          const fullCode: string = model.getValue();
          const studentSymbols = extractStudentSymbols(
            fullCode,
            position.lineNumber,
            word.word
          );

          studentSymbols.forEach((sym) => {
            const labelDesc =
              sym.kind === "function"
                ? lang === "vi"
                  ? `Hàm của bạn (Dòng ${sym.line})`
                  : `Your function (Line ${sym.line})`
                : lang === "vi"
                ? `Biến đã tạo (${sym.preview})`
                : `Your variable (${sym.preview})`;

            const insertFnWithParen = sym.kind === "function" && !hasParenAfter;

            suggestions.push({
              label: {
                label: sym.name,
                description:
                  sym.kind === "function"
                    ? lang === "vi"
                      ? "Hàm"
                      : "Function"
                    : lang === "vi"
                    ? "Biến"
                    : "Variable",
              },
              kind:
                sym.kind === "function"
                  ? monaco.languages.CompletionItemKind.Function
                  : monaco.languages.CompletionItemKind.Variable,
              detail: labelDesc,
              documentation: {
                value: `**\`${sym.preview}\`**\n\n${
                  lang === "vi"
                    ? `Khai báo trong bài làm của bạn (Dòng ${sym.line}).`
                    : `Defined in your code (Line ${sym.line}).`
                }`,
              },
              insertText: insertFnWithParen ? `${sym.name}($0)` : sym.name,
              insertTextRules: insertFnWithParen
                ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
                : undefined,
              filterText: sym.name,
              sortText: `00_${sym.name}`,
              range,
            });
          });
        }

        // B. Built-in Python Functions, Keywords, Snippets (and Methods only after '.')
        const knowledgeItems = PYTHON_KNOWLEDGE_BASE.filter((item) =>
          isDotAccess
            ? item.category === "method"
            : item.category !== "method"
        );

        knowledgeItems.forEach((item) => {
          let kind = monaco.languages.CompletionItemKind.Function;
          let sortPrefix = "10_";
          if (item.category === "keyword") {
            kind = monaco.languages.CompletionItemKind.Keyword;
            sortPrefix = "15_";
          } else if (item.category === "snippet") {
            kind = monaco.languages.CompletionItemKind.Snippet;
            sortPrefix = "25_";
          } else if (item.category === "method") {
            kind = monaco.languages.CompletionItemKind.Method;
            sortPrefix = "10_";
          } else if (item.category === "module") {
            kind = monaco.languages.CompletionItemKind.Module;
            sortPrefix = "20_";
          }

          const detail = lang === "vi" ? item.detailVi : item.detailEn;
          const doc = lang === "vi" ? item.docVi : item.docEn;

          // If "(" already exists immediately after the word (e.g. editing "print()"),
          // only insert the identifier name so we never produce "print()()".
          const avoidDoubleParen = item.isCallable && hasParenAfter;
          const finalInsertText = avoidDoubleParen
            ? item.label
            : item.insertText;
          const useSnippetRule = !avoidDoubleParen && Boolean(item.isSnippet);

          suggestions.push({
            label: {
              label: item.label,
              description: detail,
            },
            kind,
            detail: `${item.signature} — ${detail}`,
            documentation: {
              value: `**${item.signature}**\n\n${doc}\n\n\`\`\`python\n${item.example}\n\`\`\``,
            },
            insertText: finalInsertText,
            insertTextRules: useSnippetRule
              ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
              : undefined,
            sortText: `${sortPrefix}${item.label}`,
            range,
          });
        });

        return { suggestions };
      },
    }
  );

  // 2. Signature Help Provider (shows parameter hints when typing "(" or ",")
  const signatureProvider = monaco.languages.registerSignatureHelpProvider(
    "python",
    {
      signatureHelpTriggerCharacters: ["(", ","],
      provideSignatureHelp: (model: any, position: any) => {
        const lineUntilPos: string = model
          .getLineContent(position.lineNumber)
          .slice(0, position.column - 1);

        if (isInsideCommentOrPlainString(lineUntilPos)) return null;

        const call = findActiveCall(lineUntilPos);
        if (!call) return null;

        const found = PYTHON_KNOWLEDGE_BASE.find(
          (item) => item.label === call.fnName
        );

        if (found) {
          const detail = lang === "vi" ? found.detailVi : found.detailEn;
          const doc = lang === "vi" ? found.docVi : found.docEn;
          const params = parseSignatureParameters(found.signature);
          const activeParameter =
            params.length > 0
              ? Math.min(call.activeParameter, params.length - 1)
              : 0;

          return {
            value: {
              activeSignature: 0,
              activeParameter,
              signatures: [
                {
                  label: found.signature,
                  documentation: {
                    value: `**${detail}**\n\n${doc}\n\n\`\`\`python\n${found.example}\n\`\`\``,
                  },
                  parameters: params,
                },
              ],
            },
            dispose: () => {},
          };
        }

        // Also support Signature Help for student's own def functions
        const studentFns = extractStudentSymbols(
          model.getValue(),
          position.lineNumber,
          ""
        ).filter((s) => s.kind === "function" && s.name === call.fnName);

        if (studentFns.length > 0) {
          const fn = studentFns[0];
          const sig = `${fn.name}(${fn.params || ""})`;
          const params = parseSignatureParameters(sig);
          const activeParameter =
            params.length > 0
              ? Math.min(call.activeParameter, params.length - 1)
              : 0;

          return {
            value: {
              activeSignature: 0,
              activeParameter,
              signatures: [
                {
                  label: sig,
                  documentation: {
                    value:
                      lang === "vi"
                        ? `Hàm bạn đã định nghĩa ở dòng ${fn.line}.`
                        : `Function you defined on line ${fn.line}.`,
                  },
                  parameters: params,
                },
              ],
            },
            dispose: () => {},
          };
        }

        return null;
      },
    }
  );

  // 3. Hover Provider
  const hoverProvider = monaco.languages.registerHoverProvider("python", {
    provideHover: (model: any, position: any) => {
      const word = model.getWordAtPosition(position);
      if (!word) return null;

      const found = PYTHON_KNOWLEDGE_BASE.find(
        (item) => item.label === word.word
      );
      if (!found) return null;

      const detail = lang === "vi" ? found.detailVi : found.detailEn;
      const doc = lang === "vi" ? found.docVi : found.docEn;

      return {
        range: new monaco.Range(
          position.lineNumber,
          word.startColumn,
          position.lineNumber,
          word.endColumn
        ),
        contents: [
          { value: `**\`${found.signature}\`**` },
          { value: `${detail}\n\n${doc}` },
          {
            value: `\`\`\`python\n# Ví dụ / Example:\n${found.example}\n\`\`\``,
          },
        ],
      };
    },
  });

  intellisenseDisposable.push(
    completionProvider,
    signatureProvider,
    hoverProvider
  );
}
