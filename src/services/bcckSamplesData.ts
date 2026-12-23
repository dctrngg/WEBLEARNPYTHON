export interface BcckSampleProject {
  id: string;
  index: string;
  filename: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  concepts: string[];
  presentationTipsVi: { title: string; detail: string }[];
  presentationTipsEn: { title: string; detail: string }[];
  sampleInput: string;
  code: string;
}

export const BCCK_MINI_PROJECTS: BcckSampleProject[] = [
  {
    id: "may-tinh-cam-tay",
    index: "01",
    filename: "may_tinh_mini.py",
    titleVi: "Máy Tính Mini (Menu 1–4)",
    titleEn: "Mini Calculator (Menu 1–4)",
    summaryVi:
      "Nhập số 1 để cộng, 2 để trừ, 3 để nhân, 4 để chia. Rất dễ hiểu để luyện nhập input(), ép kiểu int() và câu lệnh if chon == 1.",
    summaryEn:
      "Enter 1 to add, 2 to subtract, 3 to multiply, 4 to divide. Ideal for practicing input(), int(), and if chon == 1.",
    concepts: ["print()", "biến", "input()", "if chon == 1", "for"],
    presentationTipsVi: [
      {
        title: "Hiển thị menu bằng print()",
        detail: "In rõ 4 lựa chọn 1..4 để người dùng biết cần nhập số nào.",
      },
      {
        title: "Nhận lựa chọn bằng int(input())",
        detail: "Ép kiểu int() để biến chon là số nguyên, so sánh được với 1, 2, 3, 4.",
      },
      {
        title: "Rẽ nhánh if chon == 1",
        detail: "Mỗi số ứng với 1 phép toán; thêm kiểm tra b == 0 ở phép chia để tránh lỗi.",
      },
      {
        title: "Lặp lại bằng for",
        detail: "Hỏi số lượt muốn tính (so_lan) rồi chạy vòng lặp for để tính liên tiếp.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Menu with print()",
        detail: "Display options 1–4 clearly so users know what number to type.",
      },
      {
        title: "Read choice with int(input())",
        detail: "Cast input to int so chon can be compared with 1, 2, 3, 4.",
      },
      {
        title: "Branching with if chon == 1",
        detail: "Map each number to an operation and guard b == 0 before dividing.",
      },
      {
        title: "Repeat using for",
        detail: "Ask how many calculations to run and loop with range(1, so_lan + 1).",
      },
    ],
    sampleInput: "2\n1\n15\n7\n4\n20\n4",
    code: `# BÀI MẪU 01: MÁY TÍNH MINI (MENU 1 - 4)
print("=== MÁY TÍNH MINI ===")
print("1. Phép cộng (+)")
print("2. Phép trừ (-)")
print("3. Phép nhân (*)")
print("4. Phép chia (/)")

so_lan = int(input("Bạn muốn tính mấy phép tính? "))

for i in range(1, so_lan + 1):
    print("\\n--- Lượt thứ", i, "---")
    chon = int(input("Chọn phép toán (1-4): "))
    a = float(input("Nhập số a: "))
    b = float(input("Nhập số b: "))

    if chon == 1:
        print("Kết quả:", a, "+", b, "=", a + b)
    elif chon == 2:
        print("Kết quả:", a, "-", b, "=", a - b)
    elif chon == 3:
        print("Kết quả:", a, "*", b, "=", a * b)
    elif chon == 4:
        if b == 0:
            print("Lỗi: Không thể chia cho 0!")
        else:
            print("Kết quả:", a, "/", b, "=", round(a / b, 2))
    else:
        print("Lựa chọn không hợp lệ! Hãy nhập từ 1 đến 4.")
`,
  },
  {
    id: "quan-ly-hoc-sinh",
    index: "02",
    filename: "quan_ly_hoc_sinh.py",
    titleVi: "Quản lý Học sinh Mini (Menu 1–3)",
    titleEn: "Mini Student Manager (Menu 1–3)",
    summaryVi:
      "Chọn 1 để xếp loại học lực, 2 để xét học bổng, 3 để tính điểm trung bình nhiều bạn bằng vòng lặp for.",
    summaryEn:
      "Press 1 to classify a grade, 2 to check scholarship eligibility, or 3 to average multiple students using for.",
    concepts: ["print()", "biến", "input()", "if chon == 1", "for"],
    presentationTipsVi: [
      {
        title: "Menu 3 chức năng gọn gàng",
        detail: "Người dùng chỉ cần nhập 1, 2 hoặc 3 để chọn đúng tính năng muốn dùng.",
      },
      {
        title: "Biến chon & ép kiểu float()",
        detail: "Dùng int() cho lựa chọn menu, float() cho điểm số có phần thập phân như 8.5.",
      },
      {
        title: "Xếp loại & học bổng với if/elif/else",
        detail: "So sánh ngưỡng điểm (≥8.0 Giỏi, ≥6.5 Khá, ≥5.0 TB) và điều kiện học bổng.",
      },
      {
        title: "Vòng lặp for tính trung bình",
        detail: "Ở chức năng 3, cộng dồn tong vào biến rồi chia n để ra điểm trung bình chung.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Clean 3-option menu",
        detail: "Enter 1, 2, or 3 to jump straight into a feature.",
      },
      {
        title: "int() & float() casting",
        detail: "Use int() for menu choices and float() for decimal grades like 8.5.",
      },
      {
        title: "if / elif / else rules",
        detail: "Classify scores and evaluate scholarship eligibility.",
      },
      {
        title: "for loop accumulator",
        detail: "Sum student scores inside option 3 and divide by n for the class average.",
      },
    ],
    sampleInput: "3\n2\nAn\n8.5\nBình\n7.5",
    code: `# BÀI MẪU 02: QUẢN LÝ HỌC SINH MINI (MENU 1 - 3)
print("=== QUẢN LÝ HỌC SINH MINI ===")
print("1. Xếp loại 1 học sinh")
print("2. Xét học bổng")
print("3. Tính ĐTB nhiều học sinh")

chon = int(input("Chọn chức năng (1-3): "))

if chon == 1:
    ten = input("Nhập tên học sinh: ")
    diem = float(input("Nhập điểm trung bình: "))
    if diem >= 8.0:
        print(ten, "-> Xếp loại: Giỏi")
    elif diem >= 6.5:
        print(ten, "-> Xếp loại: Khá")
    elif diem >= 5.0:
        print(ten, "-> Xếp loại: Trung bình")
    else:
        print(ten, "-> Xếp loại: Chưa đạt")

elif chon == 2:
    ten = input("Nhập tên học sinh: ")
    diem = float(input("Nhập điểm trung bình: "))
    if diem >= 8.5:
        print(ten, "-> Đạt học bổng!")
    else:
        print(ten, "-> Chưa đủ điều kiện học bổng.")

elif chon == 3:
    n = int(input("Nhập số lượng học sinh: "))
    tong = 0.0
    for i in range(1, n + 1):
        ten = input("Tên bạn thứ " + str(i) + ": ")
        diem = float(input("Điểm của " + ten + ": "))
        tong = tong + diem
    if n > 0:
        print("Điểm trung bình cả nhóm:", round(tong / n, 2))

else:
    print("Lựa chọn không hợp lệ! Hãy nhập từ 1 đến 3.")
`,
  },
  {
    id: "quan-ly-thu-vien",
    index: "03",
    filename: "quan_ly_thu_vien.py",
    titleVi: "Quản lý Thư Viện Mini (Menu 1–3)",
    titleEn: "Mini Library Manager (Menu 1–3)",
    summaryVi:
      "Chọn 1 để xem quy định, 2 để tính tiền phạt trả trễ, 3 để nhập danh sách tên sách mượn bằng vòng lặp for.",
    summaryEn:
      "Press 1 to view borrowing rules, 2 to calculate late fees, or 3 to log borrowed books with a for loop.",
    concepts: ["print()", "biến", "input()", "if chon == 1", "for"],
    presentationTipsVi: [
      {
        title: "Cấu trúc menu rõ ràng",
        detail: "Chia bài toán thư viện thành 3 lựa chọn nhỏ gọn, rất dễ demo khi thuyết trình.",
      },
      {
        title: "Tính phạt đơn giản với if/else",
        detail: "Nếu so_ngay ≤ 7 thì miễn phí, ngược lại phạt (so_ngay - 7) × 2.000đ.",
      },
      {
        title: "Lặp for in danh sách sách",
        detail: "Ở chức năng 3, nhập n quyển sách và in xác nhận từng quyển vừa mượn.",
      },
      {
        title: "Xử lý nhập sai bằng else",
        detail: "Nếu người dùng nhập số ngoài 1–3, chương trình nhắc nhở lịch sự thay vì bỏ trống.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Clear menu flow",
        detail: "Splits library tasks into 3 bite-sized options easy to demo live.",
      },
      {
        title: "Simple late-fee if/else",
        detail: "Free up to 7 days; otherwise 2,000 VND per extra day.",
      },
      {
        title: "Book logging with for",
        detail: "Option 3 records and confirms n borrowed book titles in a loop.",
      },
      {
        title: "Friendly else fallback",
        detail: "Warns the user when an invalid menu number is entered.",
      },
    ],
    sampleInput: "2\n10",
    code: `# BÀI MẪU 03: QUẢN LÝ THƯ VIỆN MINI (MENU 1 - 3)
print("=== QUẢN LÝ THƯ VIỆN MINI ===")
print("1. Xem quy định mượn sách")
print("2. Tính tiền phạt trả trễ")
print("3. Nhập danh sách sách mượn")

chon = int(input("Chọn chức năng (1-3): "))

if chon == 1:
    print("--- QUY ĐỊNH THƯ VIỆN ---")
    print("- Mượn tối đa 7 ngày miễn phí.")
    print("- Trả trễ sau 7 ngày: phạt 2.000đ / ngày.")

elif chon == 2:
    so_ngay = int(input("Nhập tổng số ngày đã mượn: "))
    if so_ngay <= 7:
        print("Trả đúng hạn! Tiền phạt: 0đ")
    else:
        tre = so_ngay - 7
        tien_phat = tre * 2000
        print("Trễ", tre, "ngày -> Tiền phạt:", tien_phat, "VNĐ")

elif chon == 3:
    n = int(input("Bạn muốn mượn mấy quyển sách? "))
    for i in range(1, n + 1):
        ten_sach = input("Tên quyển thứ " + str(i) + ": ")
        print("  => Đã ghi nhận:", ten_sach)
    print("Tổng số sách đã mượn:", n, "quyển")

else:
    print("Lựa chọn không hợp lệ! Hãy nhập từ 1 đến 3.")
`,
  },
  {
    id: "cua-hang-tra-sua",
    index: "04",
    filename: "cua_hang_tra_sua.py",
    titleVi: "Đặt Trà Sữa Mini (Menu 1–4)",
    titleEn: "Mini Milk Tea Order (Menu 1–4)",
    summaryVi:
      "Chọn món bằng số 1–4, nhập số ly, tự cộng tổng tiền bằng vòng lặp for và giảm 10% nếu đơn từ 100.000đ.",
    summaryEn:
      "Pick drinks 1–4, enter cup quantities, sum the order with a for loop, and apply 10% off at ≥100,000 VND.",
    concepts: ["print()", "biến", "input()", "if chon == 1", "for"],
    presentationTipsVi: [
      {
        title: "Ánh xạ mã số -> giá tiền",
        detail: "Dùng if chon == 1..4 để gán đúng tên món và đơn giá tương ứng.",
      },
      {
        title: "Biến tích lũy tong_tien",
        detail: "Mỗi lượt vòng lặp for cộng thêm tiền món mới vào tong_tien.",
      },
      {
        title: "Khuyến mãi bằng if",
        detail: "Kiểm tra if tong_tien >= 100000 để giảm ngay 10% trên tổng hóa đơn.",
      },
      {
        title: "Gần gũi thực tế",
        detail: "Đề tài đặt đồ uống rất quen thuộc, dễ mở rộng thêm chọn size hoặc topping khi thuyết trình.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Code-to-price mapping",
        detail: "Map choices 1–4 to drink name and unit price using if/elif.",
      },
      {
        title: "Running total variable",
        detail: "Add each item's cost to tong_tien inside the for loop.",
      },
      {
        title: "Threshold discount",
        detail: "Apply 10% off when tong_tien >= 100000.",
      },
      {
        title: "Easy to extend",
        detail: "Students can easily add cup sizes or toppings for their final demo.",
      },
    ],
    sampleInput: "2\n1\n2\n4\n2",
    code: `# BÀI MẪU 04: ĐẶT TRÀ SỮA MINI (MENU 1 - 4)
print("=== QUÁN TRÀ SỮA MINI ===")
print("1. Trà sữa trân châu : 25.000đ")
print("2. Trà đào cam sả    : 22.000đ")
print("3. Hồng trà chanh    : 18.000đ")
print("4. Matcha latte      : 30.000đ")

so_mon = int(input("Bạn muốn gọi mấy món? "))
tong_tien = 0

for i in range(1, so_mon + 1):
    print("\\n--- Món thứ", i, "---")
    chon = int(input("Chọn món (1-4): "))
    so_ly = int(input("Số lượng ly: "))

    if chon == 1:
        gia = 25000
    elif chon == 2:
        gia = 22000
    elif chon == 3:
        gia = 18000
    elif chon == 4:
        gia = 30000
    else:
        print("Mã món không hợp lệ, bỏ qua món này.")
        gia = 0

    thanh_tien = gia * so_ly
    tong_tien = tong_tien + thanh_tien
    print("  => Tiền món này:", thanh_tien, "VNĐ")

print("\\nTổng tạm tính:", tong_tien, "VNĐ")
if tong_tien >= 100000:
    giam = tong_tien // 10
    print("Giảm 10%:", giam, "VNĐ")
    print("Phải trả:", tong_tien - giam, "VNĐ")
else:
    print("Phải trả:", tong_tien, "VNĐ")
`,
  },
  {
    id: "quan-ly-chi-tieu",
    index: "05",
    filename: "quan_ly_chi_tieu.py",
    titleVi: "Quản lý Chi Tiêu Mini (Menu 1–3)",
    titleEn: "Mini Budget Tracker (Menu 1–3)",
    summaryVi:
      "Chọn 1 để kiểm tra chi 1 ngày, 2 để cộng tổng nhiều ngày bằng for, 3 để tính số ngày cần tiết kiệm mua món đồ.",
    summaryEn:
      "Press 1 to check one day's spending, 2 to sum multiple days with for, or 3 to estimate savings days.",
    concepts: ["print()", "biến", "input()", "if chon == 1", "for"],
    presentationTipsVi: [
      {
        title: "So sánh với hạn mức",
        detail: "Chức năng 1 dùng if / else báo ngay ngày hôm đó tiết kiệm hay chi vượt hạn mức.",
      },
      {
        title: "Cộng tổng bằng vòng lặp for",
        detail: "Chức năng 2 nhập chi tiêu của n ngày rồi cộng vào biến tong.",
      },
      {
        title: "Toán chia thực tế",
        detail: "Chức năng 3 dùng phép chia kiểm tra cần bao nhiêu ngày để đủ tiền mua mục tiêu.",
      },
      {
        title: "Bảo vệ phép chia 0",
        detail: "Kiểm tra moi_ngay <= 0 trước khi chia để chương trình luôn chạy an toàn.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Budget check with if/else",
        detail: "Option 1 immediately tells whether a day stayed within the limit.",
      },
      {
        title: "Sum expenses with for",
        detail: "Option 2 accumulates n daily expenses into tong.",
      },
      {
        title: "Savings goal math",
        detail: "Option 3 calculates how many days it takes to reach a target.",
      },
      {
        title: "Safe division guard",
        detail: "Validate moi_ngay > 0 before dividing.",
      },
    ],
    sampleInput: "2\n3\n30000\n45000\n25000",
    code: `# BÀI MẪU 05: QUẢN LÝ CHI TIÊU MINI (MENU 1 - 3)
print("=== QUẢN LÝ CHI TIÊU MINI ===")
print("1. Kiểm tra chi tiêu 1 ngày")
print("2. Tính tổng chi tiêu nhiều ngày")
print("3. Tính số ngày cần tiết kiệm")

chon = int(input("Chọn chức năng (1-3): "))

if chon == 1:
    han_muc = int(input("Hạn mức mỗi ngày (VNĐ): "))
    da_chi = int(input("Số tiền đã chi hôm nay (VNĐ): "))
    if da_chi <= han_muc:
        print("Tốt! Bạn còn dư:", han_muc - da_chi, "VNĐ")
    else:
        print("Cảnh báo! Bạn vượt hạn mức:", da_chi - han_muc, "VNĐ")

elif chon == 2:
    n = int(input("Bạn muốn cộng mấy ngày? "))
    tong = 0
    for ngay in range(1, n + 1):
        tien = int(input("Chi tiêu ngày " + str(ngay) + " (VNĐ): "))
        tong = tong + tien
    print("Tổng chi tiêu", n, "ngày:", tong, "VNĐ")

elif chon == 3:
    muc_tieu = int(input("Số tiền cần tiết kiệm (VNĐ): "))
    moi_ngay = int(input("Mỗi ngày tiết kiệm được (VNĐ): "))
    if moi_ngay <= 0:
        print("Số tiền tiết kiệm mỗi ngày phải lớn hơn 0!")
    else:
        so_ngay = muc_tieu // moi_ngay
        if muc_tieu % moi_ngay != 0:
            so_ngay = so_ngay + 1
        print("Bạn cần khoảng", so_ngay, "ngày để đạt mục tiêu.")

else:
    print("Lựa chọn không hợp lệ! Hãy nhập từ 1 đến 3.")
`,
  },
];
