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
    id: "quan-ly-hoc-sinh",
    index: "01",
    filename: "quan_ly_hoc_sinh.py",
    titleVi: "Quản lý & Xếp loại Học sinh",
    titleEn: "Student Grade Manager",
    summaryVi:
      "Nhập danh sách điểm Toán – Văn – Tin, tự tính điểm trung bình, xếp loại 4 mức, xét học bổng và tìm thủ khoa lớp.",
    summaryEn:
      "Enter Math, Literature, and CS scores to compute averages, classify performance, check scholarships, and find the top student.",
    concepts: ["print()", "biến", "input()", "if / elif / else", "for"],
    presentationTipsVi: [
      {
        title: "Biến & ép kiểu",
        detail: "Dùng biến đếm (so_gioi, so_kha...), biến tích lũy (tong_diem_lop) và ép kiểu int(), float() cho input().",
      },
      {
        title: "Vòng lặp for",
        detail: "Dùng for i in range(1, so_hs + 1) để nhập và xử lý lần lượt từng học sinh thay vì viết lặp code.",
      },
      {
        title: "Rẽ nhánh if / elif / else",
        detail: "Phân loại 4 mức học lực, xét học bổng với điều kiện kép and, và cập nhật thủ khoa.",
      },
      {
        title: "Trình bày print()",
        detail: "In tiêu đề rõ ràng, phiếu kết quả từng học sinh và bảng tổng kết cả lớp cuối chương trình.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Variables & casting",
        detail: "Counters, accumulators, and explicit int()/float() casting from input().",
      },
      {
        title: "for loop",
        detail: "Loop dynamically over so_hs students with range(1, so_hs + 1).",
      },
      {
        title: "if / elif / else",
        detail: "4-tier classification, compound scholarship check with and, and tracking the maximum.",
      },
      {
        title: "Clean print() output",
        detail: "Structured headers, per-student result cards, and a class summary report.",
      },
    ],
    sampleInput: "2\nNguyễn Minh An\n9\n8.5\n9.5\nTrần Gia Bảo\n6\n7\n6.5",
    code: `# =====================================================
# ỨNG DỤNG MINI: QUẢN LÝ & XẾP LOẠI HỌC SINH
# Kiến thức áp dụng: Biến, print(), input(), if-elif-else, for
# =====================================================

print("==========================================")
print("   CHƯƠNG TRÌNH QUẢN LÝ ĐIỂM HỌC SINH")
print("==========================================")

# 1. KHAI BÁO BIẾN THỐNG KÊ BAN ĐẦU
so_hs = int(input("Nhập số lượng học sinh cần quản lý: "))

tong_diem_lop = 0.0
so_gioi = 0
so_kha = 0
so_trung_binh = 0
so_chua_dat = 0

diem_cao_nhat = -1.0
hs_xuat_sac_nhat = ""

# 2. VÒNG LẶP FOR NHẬP & XỬ LÝ TỪNG HỌC SINH
for i in range(1, so_hs + 1):
    print("\\n--- Nhập thông tin học sinh thứ", i, "---")
    ho_ten = input("Họ và tên: ")
    toan = float(input("Điểm Toán: "))
    van = float(input("Điểm Ngữ văn: "))
    tin = float(input("Điểm Tin học: "))

    # Tính điểm trung bình 3 môn (làm tròn 2 chữ số)
    dtb = round((toan + van + tin) / 3, 2)
    tong_diem_lop = tong_diem_lop + dtb

    # 3. CÂU LỆNH IF - ELIF - ELSE ĐỂ XẾP LOẠI HỌC LỰC
    if dtb >= 8.0:
        xep_loai = "Giỏi"
        so_gioi = so_gioi + 1
    elif dtb >= 6.5:
        xep_loai = "Khá"
        so_kha = so_kha + 1
    elif dtb >= 5.0:
        xep_loai = "Trung bình"
        so_trung_binh = so_trung_binh + 1
    else:
        xep_loai = "Chưa đạt"
        so_chua_dat = so_chua_dat + 1

    # Kiểm tra xét học bổng (ĐTB >= 8.5 và không môn nào dưới 6.5)
    if dtb >= 8.5 and toan >= 6.5 and van >= 6.5 and tin >= 6.5:
        hoc_bong = "Đạt học bổng"
    else:
        hoc_bong = "Không"

    # Tìm học sinh có điểm cao nhất lớp
    if dtb > diem_cao_nhat:
        diem_cao_nhat = dtb
        hs_xuat_sac_nhat = ho_ten

    # In phiếu kết quả của từng học sinh
    print("=> Kết quả:", ho_ten, "| ĐTB:", dtb, "| Xếp loại:", xep_loai, "|", hoc_bong)

# 4. IN BÁO CÁO TỔNG KẾT CUỐI CHƯƠNG TRÌNH
print("\\n==========================================")
print("         BÁO CÁO TỔNG KẾT LỚP HỌC")
print("==========================================")

if so_hs > 0:
    dtb_chung = round(tong_diem_lop / so_hs, 2)
    print("Tổng số học sinh đã nhập:", so_hs)
    print("Điểm trung bình chung cả lớp:", dtb_chung)
    print("- Số học sinh Giỏi:", so_gioi)
    print("- Số học sinh Khá:", so_kha)
    print("- Số học sinh Trung bình:", so_trung_binh)
    print("- Số học sinh Chưa đạt:", so_chua_dat)
    print("Thủ khoa lớp:", hs_xuat_sac_nhat, "với ĐTB =", diem_cao_nhat)
else:
    print("Chưa có dữ liệu học sinh nào để thống kê.")
`,
  },
  {
    id: "quan-ly-thu-vien",
    index: "02",
    filename: "quan_ly_thu_vien.py",
    titleVi: "Quản lý Mượn – Trả Sách Thư Viện",
    titleEn: "School Library Return Tracker",
    summaryVi:
      "Ghi nhận từng phiếu trả sách, tự kiểm tra quá hạn theo quy định 7 ngày, tính tiền phạt lũy tiến và thống kê cuối ngày.",
    summaryEn:
      "Record book returns, detect overdue items past the 7-day grace period, compute tiered fines, and print daily summaries.",
    concepts: ["print()", "biến", "input()", "if / elif / else", "for"],
    presentationTipsVi: [
      {
        title: "Biến đếm & cộng dồn",
        detail: "Theo dõi tổng số sách thu hồi (tong_sach), số lượt đúng hạn/quá hạn và tổng tiền phạt.",
      },
      {
        title: "Vòng lặp for theo phiếu",
        detail: "Xử lý lần lượt so_luot phiếu trả sách trong ngày bằng một khung lệnh gọn gàng.",
      },
      {
        title: "Tính phạt bậc thang",
        detail: "Dùng if / elif / else tách 3 mốc: đúng hạn (≤7 ngày), trễ nhẹ (8–14 ngày) và quá hạn nặng (>14 ngày).",
      },
      {
        title: "Tìm bạn đọc tích cực",
        detail: "Cập nhật max_sach và ban_doc_tich_cuc mỗi khi gặp lượt mượn nhiều sách hơn.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Counters & totals",
        detail: "Track total books returned, on-time vs overdue counts, and total fines collected.",
      },
      {
        title: "for loop over returns",
        detail: "Process every return slip cleanly in one repeatable block.",
      },
      {
        title: "Tiered fine logic",
        detail: "Use if / elif / else for 3 ranges: on time (≤7), mild late (8–14), and heavy overdue (>14).",
      },
      {
        title: "Top reader tracking",
        detail: "Keep updating max_sach and ban_doc_tich_cuc to recognize the most active reader.",
      },
    ],
    sampleInput: "2\nLê Hoàng Nam\nLập trình Python 10\n2\n5\nPhạm Thảo Vy\nToán rời rạc\n3\n12",
    code: `# =====================================================
# ỨNG DỤNG MINI: QUẢN LÝ MƯỢN - TRẢ SÁCH THƯ VIỆN
# Kiến thức áp dụng: Biến, print(), input(), if-elif-else, for
# =====================================================

print("==============================================")
print("   CHƯƠNG TRÌNH QUẢN LÝ THƯ VIỆN TRƯỜNG HỌC")
print("==============================================")
print("Quy định: Mượn tối đa 7 ngày miễn phí.")
print("- Trễ từ 1 đến 7 ngày (ngày 8..14): phạt 2.000đ/ngày/quyển")
print("- Trễ trên 7 ngày (từ ngày 15 trở đi): phạt 5.000đ/ngày/quyển")

# 1. KHAI BÁO BIẾN THỐNG KÊ
so_luot = int(input("\\nNhập số lượt học sinh trả sách hôm nay: "))

tong_sach = 0
dung_han = 0
qua_han = 0
tong_tien_phat = 0

max_sach = -1
ban_doc_tich_cuc = ""

# 2. VÒNG LẶP FOR XỬ LÝ TỪNG LƯỢT MƯỢN - TRẢ
for i in range(1, so_luot + 1):
    print("\\n--- Phiếu trả sách số", i, "---")
    ten_hs = input("Tên học sinh: ")
    ten_sach = input("Tên sách mượn: ")
    so_quyen = int(input("Số quyển mượn: "))
    so_ngay = int(input("Tổng số ngày đã mượn: "))

    tong_sach = tong_sach + so_quyen

    # 3. CÂU LỆNH IF - ELIF - ELSE KIỂM TRA HẠN TRẢ & TÍNH TIỀN PHẠT
    if so_ngay <= 7:
        trang_thai = "Trả đúng hạn"
        tien_phat = 0
        dung_han = dung_han + 1
    elif so_ngay <= 14:
        so_ngay_tre = so_ngay - 7
        trang_thai = "Trễ hạn nhẹ (" + str(so_ngay_tre) + " ngày)"
        tien_phat = so_ngay_tre * 2000 * so_quyen
        qua_han = qua_han + 1
    else:
        so_ngay_tre = so_ngay - 7
        trang_thai = "Quá hạn nặng (" + str(so_ngay_tre) + " ngày)"
        tien_phat = so_ngay_tre * 5000 * so_quyen
        qua_han = qua_han + 1

    tong_tien_phat = tong_tien_phat + tien_phat

    # Ghi nhận bạn đọc mượn nhiều sách nhất
    if so_quyen > max_sach:
        max_sach = so_quyen
        ban_doc_tich_cuc = ten_hs

    print("=> Phiếu:", ten_hs, "| Sách:", ten_sach, "| SL:", so_quyen, "|", trang_thai, "| Phạt:", tien_phat, "VNĐ")

# 4. BÁO CÁO TỔNG KẾT THƯ VIỆN
print("\\n==============================================")
print("         BÁO CÁO THƯ VIỆN CUỐI NGÀY")
print("==============================================")

if so_luot > 0:
    print("Tổng số lượt trả sách:", so_luot)
    print("Tổng số quyển sách đã thu hồi:", tong_sach)
    print("- Số lượt trả đúng hạn:", dung_han)
    print("- Số lượt trả quá hạn:", qua_han)
    print("Tổng tiền phạt thu được:", tong_tien_phat, "VNĐ")
    print("Bạn đọc mượn nhiều nhất:", ban_doc_tich_cuc, "(", max_sach, "quyển )")
else:
    print("Hôm nay chưa có lượt trả sách nào.")
`,
  },
  {
    id: "may-tinh-cam-tay",
    index: "03",
    filename: "may_tinh_cam_tay.py",
    titleVi: "Máy Tính Cầm Tay Đa Năng",
    titleEn: "Multi-Operation Calculator",
    summaryVi:
      "Thực hiện liên tiếp nhiều phép tính (+, -, *, /, //, %, **), tự bắt lỗi chia cho 0 và thống kê kết quả lớn nhất.",
    summaryEn:
      "Run batches of arithmetic operations (+, -, *, /, //, %, **), guard against division by zero, and report the largest result.",
    concepts: ["print()", "biến", "input()", "if / elif / else", "for"],
    presentationTipsVi: [
      {
        title: "Biến cờ (flag) Boolean",
        detail: "Dùng hop_le và da_co_ket_qua để kiểm soát trường hợp chia cho 0 hoặc phép toán sai.",
      },
      {
        title: "7 phép toán Python",
        detail: "Phân biệt rõ / (chia thường), // (chia nguyên), % (chia lấy dư) và ** (lũy thừa).",
      },
      {
        title: "if lồng nhau bắt lỗi",
        detail: "Kiểm tra b == 0 trước khi chia để chương trình không bị dừng đột ngột (ZeroDivisionError).",
      },
      {
        title: "Thống kê phiên tính",
        detail: "Đếm số lượt thành công, số lượt lỗi và lưu giá trị kết quả lớn nhất tính được.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Boolean flag variables",
        detail: "Use hop_le and da_co_ket_qua to handle invalid operations and max tracking safely.",
      },
      {
        title: "7 Python operators",
        detail: "Highlight /, //, %, and ** directly in an interactive tool.",
      },
      {
        title: "Nested if guards",
        detail: "Check b == 0 before division to prevent runtime crashes.",
      },
      {
        title: "Session analytics",
        detail: "Count valid vs errored calculations and track the highest value computed.",
      },
    ],
    sampleInput: "3\n12\n+\n8\n10\n/\n0\n2\n**\n5",
    code: `# =====================================================
# ỨNG DỤNG MINI: MÁY TÍNH CẦM TAY ĐA NĂNG
# Kiến thức áp dụng: Biến, print(), input(), if-elif-else, for
# =====================================================

print("==============================================")
print("      MÁY TÍNH CẦM TAY PYTHON MINI")
print("==============================================")
print("Các phép toán hỗ trợ:")
print("  +  : Cộng        |  -  : Trừ")
print("  *  : Nhân        |  /  : Chia thường")
print("  // : Chia nguyên |  %  : Chia lấy dư")
print("  ** : Lũy thừa (a mũ b)")

# 1. KHAI BÁO BIẾN THEO DÕI PHIÊN TÍNH TOÁN
so_luot = int(input("\\nBạn muốn thực hiện bao nhiêu phép tính? "))

so_thanh_cong = 0
so_loi = 0
da_co_ket_qua = False
ket_qua_lon_nhat = 0.0

# 2. VÒNG LẶP FOR THỰC HIỆN TỪNG PHÉP TOÁN
for i in range(1, so_luot + 1):
    print("\\n--- Phép tính thứ", i, "---")
    a = float(input("Nhập số thứ nhất (a): "))
    phep_toan = input("Nhập phép toán (+, -, *, /, //, %, **): ").strip()
    b = float(input("Nhập số thứ hai (b): "))

    hop_le = True
    ket_qua = 0.0

    # 3. CÂU LỆNH IF - ELIF - ELSE XỬ LÝ TỪNG PHÉP TOÁN
    if phep_toan == "+":
        ket_qua = a + b
    elif phep_toan == "-":
        ket_qua = a - b
    elif phep_toan == "*":
        ket_qua = a * b
    elif phep_toan == "/":
        if b == 0:
            print("=> Lỗi: Không thể chia cho 0!")
            hop_le = False
        else:
            ket_qua = round(a / b, 4)
    elif phep_toan == "//":
        if b == 0:
            print("=> Lỗi: Không thể chia lấy phần nguyên cho 0!")
            hop_le = False
        else:
            ket_qua = a // b
    elif phep_toan == "%":
        if b == 0:
            print("=> Lỗi: Không thể chia lấy dư cho 0!")
            hop_le = False
        else:
            ket_qua = a % b
    elif phep_toan == "**":
        ket_qua = a ** b
    else:
        print("=> Lỗi: Phép toán", phep_toan, "không hợp lệ!")
        hop_le = False

    # Cập nhật thống kê & in kết quả
    if hop_le:
        so_thanh_cong = so_thanh_cong + 1
        print("=> Kết quả:", a, phep_toan, b, "=", ket_qua)
        if not da_co_ket_qua or ket_qua > ket_qua_lon_nhat:
            ket_qua_lon_nhat = ket_qua
            da_co_ket_qua = True
    else:
        so_loi = so_loi + 1

# 4. TỔNG KẾT PHIÊN SỬ DỤNG MÁY TÍNH
print("\\n==============================================")
print("         THỐNG KÊ PHIÊN TÍNH TOÁN")
print("==============================================")
print("Tổng số lượt đã bấm:", so_luot)
print("- Số phép tính thành công:", so_thanh_cong)
print("- Số phép tính lỗi / sai cú pháp:", so_loi)
if da_co_ket_qua:
    print("Giá trị kết quả lớn nhất tính được:", ket_qua_lon_nhat)
`,
  },
  {
    id: "cua-hang-tra-sua",
    index: "04",
    filename: "cua_hang_tra_sua.py",
    titleVi: "Quản lý Quán Trà Sữa & Căng-tin",
    titleEn: "Milk Tea & Canteen Order App",
    summaryVi:
      "Chọn món từ menu 4 thức uống, tính phụ thu size L, tự giảm 10% cho đơn từ 100.000đ và chốt doanh thu cuối ca.",
    summaryEn:
      "Take orders from a 4-drink menu, apply size-L upgrades, give 10% off orders ≥100,000 VND, and summarize shift revenue.",
    concepts: ["print()", "biến", "input()", "if / elif / else", "for"],
    presentationTipsVi: [
      {
        title: "Biến thực đơn & doanh thu",
        detail: "Khởi tạo biến đếm đơn hợp lệ, tổng ly bán ra, tổng tiền giảm và doanh thu thực nhận.",
      },
      {
        title: "Vòng lặp for nhập đơn",
        detail: "Quản lý nhiều hóa đơn liên tiếp trong một ca bán hàng chỉ với 1 vòng lặp.",
      },
      {
        title: "Điều kiện chọn món & khuyến mãi",
        detail: "Dùng if / elif / else chọn đồ uống, kiểm tra size L (+5.000đ/ly) và giảm 10% nếu tổng ≥ 100.000đ.",
      },
      {
        title: "Báo cáo cuối ca",
        detail: "In hóa đơn rõ ràng từng khách và tìm đơn hàng có giá trị lớn nhất trong ngày.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Revenue & counter variables",
        detail: "Track valid orders, total cups sold, total discounts, and net revenue.",
      },
      {
        title: "for loop over orders",
        detail: "Process multiple customer receipts smoothly within one shift.",
      },
      {
        title: "Menu & discount rules",
        detail: "Select drinks via if/elif/else, add size-L surcharge (+5,000), and apply 10% off at ≥100,000.",
      },
      {
        title: "Shift summary",
        detail: "Print formatted receipts and highlight the highest-value order.",
      },
    ],
    sampleInput: "2\nMinh Khôi\n1\nL\n4\nNgọc Hân\n3\nM\n2",
    code: `# =====================================================
# ỨNG DỤNG MINI: QUẢN LÝ QUÁN TRÀ SỮA & CĂNG-TIN
# Kiến thức áp dụng: Biến, print(), input(), if-elif-else, for
# =====================================================

print("==============================================")
print("      QUẢN LÝ QUÁN TRÀ SỮA HỌC ĐƯỜNG")
print("==============================================")
print("MENU (Size M chuẩn | Size L +5.000đ/ly):")
print("  1. Trà sữa trân châu  : 25.000đ")
print("  2. Hồng trà chanh     : 18.000đ")
print("  3. Matcha latte       : 30.000đ")
print("  4. Trà đào cam sả     : 22.000đ")
print("Ưu đãi: Đơn từ 100.000đ được giảm ngay 10%!")

# 1. KHAI BÁO BIẾN THỐNG KÊ CA BÁN HÀNG
so_don = int(input("\\nNhập số đơn hàng trong ca: "))

tong_don_hop_le = 0
tong_ly = 0
tong_doanh_thu = 0
tong_tien_giam = 0
don_lon_nhat = -1
khach_mua_nhieu_nhat = ""

# 2. VÒNG LẶP FOR XỬ LÝ TỪNG ĐƠN HÀNG
for i in range(1, so_don + 1):
    print("\\n--- Đơn hàng số", i, "---")
    ten_khach = input("Tên khách hàng: ")
    ma_mon = int(input("Chọn mã món (1-4): "))
    size = input("Chọn size (M hoặc L): ").strip().upper()
    so_luong = int(input("Số lượng ly: "))

    hop_le = True
    ten_mon = ""
    don_gia = 0

    # 3. CÂU LỆNH IF - ELIF - ELSE XÁC ĐỊNH MÓN & GIÁ
    if ma_mon == 1:
        ten_mon = "Trà sữa trân châu"
        don_gia = 25000
    elif ma_mon == 2:
        ten_mon = "Hồng trà chanh"
        don_gia = 18000
    elif ma_mon == 3:
        ten_mon = "Matcha latte"
        don_gia = 30000
    elif ma_mon == 4:
        ten_mon = "Trà đào cam sả"
        don_gia = 22000
    else:
        print("=> Lỗi: Mã món", ma_mon, "không có trong menu!")
        hop_le = False

    if hop_le and so_luong <= 0:
        print("=> Lỗi: Số lượng ly phải lớn hơn 0!")
        hop_le = False

    if hop_le:
        if size == "L":
            don_gia = don_gia + 5000
            ten_size = "L"
        else:
            ten_size = "M"

        tam_tinh = don_gia * so_luong

        # Áp dụng khuyến mãi 10% nếu đơn từ 100.000đ trở lên
        if tam_tinh >= 100000:
            tien_giam = tam_tinh // 10
        else:
            tien_giam = 0

        thanh_tien = tam_tinh - tien_giam

        tong_don_hop_le = tong_don_hop_le + 1
        tong_ly = tong_ly + so_luong
        tong_tien_giam = tong_tien_giam + tien_giam
        tong_doanh_thu = tong_doanh_thu + thanh_tien

        if thanh_tien > don_lon_nhat:
            don_lon_nhat = thanh_tien
            khach_mua_nhieu_nhat = ten_khach

        print("=> Hóa đơn:", ten_khach, "|", so_luong, "ly", ten_mon, "(Size", ten_size + ")",
              "| Tạm tính:", tam_tinh, "đ | Giảm:", tien_giam, "đ | Phải trả:", thanh_tien, "đ")

# 4. BÁO CÁO DOANH THU CUỐI CA
print("\\n==============================================")
print("         BÁO CÁO DOANH THU CUỐI CA")
print("==============================================")

if tong_don_hop_le > 0:
    print("Số đơn hàng hợp lệ:", tong_don_hop_le, "/", so_don)
    print("Tổng số ly đã bán:", tong_ly)
    print("Tổng tiền đã giảm khuyến mãi:", tong_tien_giam, "VNĐ")
    print("Tổng doanh thu thực nhận:", tong_doanh_thu, "VNĐ")
    print("Đơn hàng lớn nhất:", khach_mua_nhieu_nhat, "(", don_lon_nhat, "VNĐ )")
else:
    print("Chưa có đơn hàng hợp lệ nào trong ca.")
`,
  },
  {
    id: "quan-ly-chi-tieu",
    index: "05",
    filename: "quan_ly_chi_tieu.py",
    titleVi: "Quản lý Chi Tiêu & Tiết Kiệm",
    titleEn: "Personal Budget & Savings Tracker",
    summaryVi:
      "Theo dõi chi ăn uống, học tập, giải trí theo từng ngày, so với hạn mức đặt ra và báo số tiền dư/thiếu cuối tuần.",
    summaryEn:
      "Track daily food, study, and leisure spending against a budget limit, then report total surplus or deficit.",
    concepts: ["print()", "biến", "input()", "if / elif / else", "for"],
    presentationTipsVi: [
      {
        title: "Biến ngân sách & cộng dồn",
        detail: "Lưu hạn mức mỗi ngày, tổng chi theo từng danh mục (ăn uống, học tập, giải trí) và tổng chi cả kỳ.",
      },
      {
        title: "Vòng lặp for theo ngày",
        detail: "Lặp qua so_ngay ngày liên tiếp để nhập và đánh giá thói quen chi tiêu từng ngày.",
      },
      {
        title: "Phân loại 3 mức bằng if/elif/else",
        detail: "Tự đánh giá từng ngày là 'Tiết kiệm tốt' (≤70% hạn mức), 'Hợp lý' (≤100%) hay 'Vượt hạn mức'.",
      },
      {
        title: "Cân đối dư / thiếu",
        detail: "So sánh tổng chi với tổng ngân sách để in lời khuyên tài chính và ngày chi nhiều nhất.",
      },
    ],
    presentationTipsEn: [
      {
        title: "Budget accumulators",
        detail: "Store daily limit, category totals (food, study, fun), and overall spend.",
      },
      {
        title: "for loop by day",
        detail: "Iterate across so_ngay consecutive days to collect and classify each day's expenses.",
      },
      {
        title: "3-level budget status",
        detail: "Classify days as Great Savings (≤70%), Balanced (≤100%), or Over Budget.",
      },
      {
        title: "Surplus / deficit check",
        detail: "Compare total spending against total budget and highlight the highest-spend day.",
      },
    ],
    sampleInput: "3\n50000\n20000\n10000\n0\n30000\n15000\n20000\n25000\n20000\n5000",
    code: `# =====================================================
# ỨNG DỤNG MINI: QUẢN LÝ CHI TIÊU & TIẾT KIỆM CÁ NHÂN
# Kiến thức áp dụng: Biến, print(), input(), if-elif-else, for
# =====================================================

print("==============================================")
print("   CHƯƠNG TRÌNH QUẢN LÝ CHI TIÊU CÁ NHÂN")
print("==============================================")

# 1. KHAI BÁO NGÂN SÁCH & BIẾN THỐNG KÊ
so_ngay = int(input("Nhập số ngày muốn theo dõi: "))
han_muc_ngay = int(input("Nhập hạn mức chi tiêu mỗi ngày (VNĐ): "))

tong_an = 0
tong_hoc = 0
tong_giai_tri = 0
tong_chi = 0

ngay_tiet_kiem = 0
ngay_hop_ly = 0
ngay_vuot = 0

chi_cao_nhat = -1
ngay_chi_nhieu_nhat = 0

# 2. VÒNG LẶP FOR NHẬP CHI TIÊU TỪNG NGÀY
for ngay in range(1, so_ngay + 1):
    print("\\n--- Ngày thứ", ngay, "---")
    an = int(input("Tiền ăn uống (VNĐ): "))
    hoc = int(input("Tiền học tập / sách vở (VNĐ): "))
    giai_tri = int(input("Tiền giải trí / đi chơi (VNĐ): "))

    chi_ngay = an + hoc + giai_tri
    tong_an = tong_an + an
    tong_hoc = tong_hoc + hoc
    tong_giai_tri = tong_giai_tri + giai_tri
    tong_chi = tong_chi + chi_ngay

    # 3. CÂU LỆNH IF - ELIF - ELSE ĐÁNH GIÁ MỨC CHI TRONG NGÀY
    if chi_ngay <= han_muc_ngay * 0.7:
        danh_gia = "Tiết kiệm tốt"
        ngay_tiet_kiem = ngay_tiet_kiem + 1
    elif chi_ngay <= han_muc_ngay:
        danh_gia = "Hợp lý"
        ngay_hop_ly = ngay_hop_ly + 1
    else:
        vuot = chi_ngay - han_muc_ngay
        danh_gia = "Vượt hạn mức " + str(vuot) + "đ"
        ngay_vuot = ngay_vuot + 1

    # Tìm ngày chi tiêu nhiều nhất
    if chi_ngay > chi_cao_nhat:
        chi_cao_nhat = chi_ngay
        ngay_chi_nhieu_nhat = ngay

    print("=> Tổng chi ngày", ngay, ":", chi_ngay, "VNĐ | Đánh giá:", danh_gia)

# 4. BÁO CÁO TỔNG KẾT CHI TIÊU
print("\\n==============================================")
print("         BÁO CÁO TỔNG KẾT TÀI CHÍNH")
print("==============================================")

if so_ngay > 0:
    tong_ngan_sach = so_ngay * han_muc_ngay
    chenh_lech = tong_ngan_sach - tong_chi
    chi_tb = tong_chi // so_ngay

    print("Tổng ngân sách dự kiến:", tong_ngan_sach, "VNĐ")
    print("Tổng chi tiêu thực tế:", tong_chi, "VNĐ (TB:", chi_tb, "VNĐ/ngày)")
    print("- Ăn uống:", tong_an, "VNĐ")
    print("- Học tập:", tong_hoc, "VNĐ")
    print("- Giải trí:", tong_giai_tri, "VNĐ")
    print("- Ngày tiết kiệm tốt:", ngay_tiet_kiem, "| Hợp lý:", ngay_hop_ly, "| Vượt:", ngay_vuot)
    print("Ngày chi nhiều nhất: Ngày", ngay_chi_nhieu_nhat, "(", chi_cao_nhat, "VNĐ )")

    if chenh_lech >= 0:
        print("=> KẾT LUẬN: Bạn tiết kiệm được", chenh_lech, "VNĐ. Rất tốt!")
    else:
        print("=> CẢNH BÁO: Bạn đang chi vượt ngân sách", -chenh_lech, "VNĐ!")
else:
    print("Chưa có ngày nào được ghi nhận.")
`,
  },
];
