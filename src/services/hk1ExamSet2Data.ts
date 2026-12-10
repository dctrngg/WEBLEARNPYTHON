import { ExamMcqQuestion, ExamTrueFalseQuestion } from "./hk1ExamData";

/**
 * Đề 2 — Đề Luyện tập Bổ sung Kiểm tra Học kì I - Môn Tin học 10
 * Cấu trúc bám sát 100% ma trận Đề 1:
 *  - Phần I: 40 câu Trắc nghiệm nhiều lựa chọn (đáp án phân bổ đều A/B/C/D)
 *  - Phần II: 20 câu Trắc nghiệm Đúng - Sai (mỗi câu 4 mệnh đề a, b, c, d = 80 ý)
 * Lưu trữ tĩnh trên client (0 lượt đọc/ghi Firebase).
 */

export const HK1_EXAM_SET2_TITLE =
  "ĐỀ LUYỆN TẬP SỐ 2 — ÔN TẬP KIỂM TRA HỌC KÌ I TIN HỌC 10";

export const HK1_SET2_MCQ_QUESTIONS: ExamMcqQuestion[] = [
  // --- Chủ đề 1: An toàn thông tin, Malware, Internet & Bản quyền (Câu 1 - 11) ---
  {
    id: "hk1_s2_mcq_1",
    num: 1,
    question:
      "Loại phần mềm độc hại nào khóa hoặc mã hóa toàn bộ tệp dữ liệu trên máy nạn nhân rồi yêu cầu trả tiền để lấy khóa giải mã?",
    options: [
      "Phần mềm quảng cáo (Adware).",
      "Phần mềm tống tiền (Ransomware).",
      "Sâu máy tính (Worm).",
      "Phần mềm gián điệp (Spyware).",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_2",
    num: 2,
    question:
      "Đặc trưng nhận diện của mã độc Ngựa Troy (Trojan horse) là gì?",
    options: [
      "Tự nhân bản qua mạng mà không cần người dùng cài đặt.",
      "Chỉ tồn tại trong các tệp văn bản thuần túy (.txt).",
      "Ngụy trang dưới vỏ bọc một phần mềm hữu ích hoặc trò chơi miễn phí để lừa người dùng cài đặt.",
      "Luôn hiển thị thông báo xin phép trước khi đánh cắp dữ liệu.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_3",
    num: 3,
    question:
      "Mật khẩu nào sau đây được đánh giá là mạnh và an toàn nhất cho tài khoản học tập trực tuyến?",
    options: [
      "12345678",
      "nguyenvana",
      "Tin10@2026#Py!",
      "01012010",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_4",
    num: 4,
    question:
      "Xác thực hai yếu tố (2FA) giúp bảo vệ tài khoản tốt hơn vì lý do nào sau đây?",
    options: [
      "Giúp người dùng đăng nhập mà không cần nhớ mật khẩu.",
      "Yêu cầu thêm một lớp xác nhận (như mã OTP) bên cạnh mật khẩu khi đăng nhập.",
      "Tự động tăng tốc độ đường truyền mạng khi truy cập trang web.",
      "Tự động xóa toàn bộ lịch sử duyệt web sau mỗi lần tắt máy.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_5",
    num: 5,
    question:
      "Để tìm kiếm chính xác một cụm từ cố định trên Google (ví dụ cụm từ \"Tin học 10\"), học sinh nên đặt cụm từ đó trong cặp ký hiệu nào?",
    options: [
      "Dấu ngoặc kép \"Tin học 10\".",
      "Dấu ngoặc nhọn {Tin học 10}.",
      "Dấu ngoặc vuông [Tin học 10].",
      "Dấu ngoặc đơn (Tin học 10).",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_6",
    num: 6,
    question:
      "Khi gặp một tin tức giật gân chưa rõ nguồn gốc lan truyền trên mạng xã hội, học sinh nên ứng xử như thế nào?",
    options: [
      "Chia sẻ ngay lập tức lên nhóm lớp để mọi người cùng biết sớm.",
      "Bình luận công kích các cá nhân được nhắc tới trong bài viết.",
      "Kiểm chứng thông tin từ các nguồn báo chí, cổng thông tin chính thống trước khi tin hoặc chia sẻ.",
      "Lưu về máy và đăng lại trên trang cá nhân để tăng lượt tương tác.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_7",
    num: 7,
    question:
      "Hành vi nào sau đây thể hiện văn hóa ứng xử tích cực, văn minh trên không gian mạng?",
    options: [
      "Đăng ảnh chụp trộm bạn học với lời bình luận chế giễu.",
      "Sử dụng ngôn từ lịch sự, tôn trọng ý kiến khác biệt khi thảo luận nhóm trực tuyến.",
      "Tạo nhiều tài khoản ảo để bình luận tiêu cực vào bài viết của người khác.",
      "Công khai số điện thoại và địa chỉ nhà của bạn cùng lớp lên diễn đàn mở.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_8",
    num: 8,
    question:
      "Quyền tài sản trong bản quyền phần mềm cho phép chủ sở hữu thực hiện hành động nào sau đây?",
    options: [
      "Bắt buộc mọi người dùng phải sử dụng phần mềm miễn phí vĩnh viễn.",
      "Khai thác thương mại, sao chép, phân phối hoặc cấp phép sử dụng phần mềm để thu lợi ích kinh tế.",
      "Cấm người dùng đọc hướng dẫn sử dụng công khai của phần mềm.",
      "Thay đổi tên tác giả sáng tạo ban đầu của phần mềm.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_9",
    num: 9,
    question:
      "Phần mềm nào sau đây là ví dụ tiêu biểu cho phần mềm nguồn mở (Open Source Software)?",
    options: [
      "Adobe Photoshop.",
      "Microsoft Word.",
      "Inkscape.",
      "CorelDRAW.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_10",
    num: 10,
    question:
      "Giấy phép công cộng GNU GPL quy định điều gì đối với các phần mềm kế thừa mã nguồn mở thuộc giấy phép này?",
    options: [
      "Phải đóng kín mã nguồn và bán bản quyền độc quyền.",
      "Không được phép chỉnh sửa bất kỳ dòng lệnh nào trong mã nguồn gốc.",
      "Sản phẩm phát triển tiếp theo cũng phải công bố mã nguồn mở theo giấy phép tương tự.",
      "Chỉ được chạy trên hệ điều hành Windows.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_11",
    num: 11,
    question:
      "Hành động nào sau đây KHÔNG vi phạm bản quyền tác giả khi làm bài thuyết trình Tin học?",
    options: [
      "Sao chép nguyên văn bài viết của tác giả khác rồi ghi tên mình là tác giả.",
      "Sử dụng hình ảnh có giấy phép Creative Commons (CC) và ghi rõ tên tác giả, nguồn trích dẫn.",
      "Tải phần mềm thương mại đã bẻ khóa để chèn hiệu ứng vào bài trình chiếu.",
      "Xóa logo bản quyền (watermark) trên ảnh trả phí để sử dụng miễn phí.",
    ],
    correctIndex: 1,
  },

  // --- Chủ đề 2: Đồ họa vectơ & Phần mềm Inkscape (Câu 12 - 30) ---
  {
    id: "hk1_s2_mcq_12",
    num: 12,
    question:
      "Loại hình ảnh nào được cấu tạo từ lưới các điểm ảnh (pixel) và dễ bị vỡ hạt khi phóng to nhiều lần?",
    options: [
      "Đồ họa vectơ (Vector graphics).",
      "Đồ họa điểm ảnh (Raster / Bitmap graphics).",
      "Đồ họa đường dẫn (Path graphics).",
      "Đồ họa đối tượng hình học toán học.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_13",
    num: 13,
    question:
      "Trong Inkscape, hộp chứa các công cụ vẽ cơ bản (Select, Node, Rectangle, Circle, Text...) nằm ở cạnh trái màn hình gọi là gì?",
    options: [
      "Bảng màu (Color Palette).",
      "Thanh bảng chọn (Menu bar).",
      "Hộp công cụ (Toolbox).",
      "Thanh trạng thái (Status bar).",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_14",
    num: 14,
    question:
      "Để giữ nguyên tỉ lệ chiều rộng và chiều cao khi vẽ hình vuông bằng công cụ hình chữ nhật (hoặc hình tròn bằng công cụ hình elip) trong Inkscape, em nhấn giữ phím nào trong lúc kéo chuột?",
    options: [
      "Phím Ctrl.",
      "Phím Alt.",
      "Phím Tab.",
      "Phím Esc.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_15",
    num: 15,
    question:
      "Trong Inkscape, muốn đưa một đối tượng đang chọn lên lớp trên cùng (che phủ các đối tượng khác), em dùng lệnh nào trong bảng chọn Object?",
    options: [
      "Lower to bottom.",
      "Raise to top.",
      "Lower one step.",
      "Ungroup.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_16",
    num: 16,
    question:
      "Khi chọn nhiều đối tượng rời rạc cùng lúc bằng công cụ Select trong Inkscape, em cần nhấn giữ phím nào rồi nhấp chuột vào từng đối tượng?",
    options: [
      "Phím Shift.",
      "Phím Backspace.",
      "Phím Caps Lock.",
      "Phím Enter.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_17",
    num: 17,
    question:
      "Trong hộp thoại Fill and Stroke, thẻ nào dùng để thiết lập độ dày (Width) và kiểu nét đứt (Dashes) cho đường viền đối tượng?",
    options: [
      "Thẻ Fill.",
      "Thẻ Stroke paint.",
      "Thẻ Stroke style.",
      "Thẻ Document Properties.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_18",
    num: 18,
    question:
      "Trong Inkscape, kiểu tô màu chuyển tiếp lan tỏa từ tâm ra ngoài theo hình tròn hoặc elip được gọi là gì?",
    options: [
      "Flat color.",
      "Linear gradient.",
      "Radial gradient.",
      "No paint.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_19",
    num: 19,
    question:
      "Thuộc tính Opacity (độ mờ đục) trong bảng Fill and Stroke có tác dụng gì?",
    options: [
      "Thay đổi độ dày của đường viền xung quanh đối tượng.",
      "Điều chỉnh mức độ trong suốt của đối tượng (0% là trong suốt hoàn toàn, 100% là đặc hoàn toàn).",
      "Xoay đối tượng theo một góc xác định.",
      "Bo tròn các góc của hình đa giác.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_20",
    num: 20,
    question:
      "Kết quả của phép trừ (Path -> Difference) giữa hai hình đang chọn trong Inkscape là gì?",
    options: [
      "Gộp hai hình thành một hình duy nhất.",
      "Lấy hình ở lớp dưới trừ đi phần diện tích bị hình ở lớp trên che khuất (hình lớp trên biến mất).",
      "Chỉ giữ lại phần diện tích chung giao nhau của hai hình.",
      "Tách một hình thành nhiều mảnh nhỏ rời nhau.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_21",
    num: 21,
    question:
      "Kết quả của phép loại trừ (Path -> Exclusion) giữa hai đối tượng hình vẽ giao nhau là gì?",
    options: [
      "Giữ lại phần diện tích riêng của hai hình và làm rỗng (loại bỏ) phần diện tích giao nhau ở giữa.",
      "Chỉ giữ lại phần diện tích giao nhau và xóa bỏ phần bên ngoài.",
      "Xóa bỏ hoàn toàn cả hai đối tượng khỏi trang vẽ.",
      "Giữ nguyên cả hai hình và nhóm chúng lại với nhau.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_22",
    num: 22,
    question:
      "Trong Inkscape, phím tắt để kích hoạt nhanh công cụ chỉnh nút (Node tool) là phím nào?",
    options: ["F1", "F2", "F4", "F8"],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_23",
    num: 23,
    question:
      "Công cụ nào trong Inkscape dùng để vẽ tự do các đoạn thẳng gấp khúc và đường cong Bezier?",
    options: [
      "Công cụ vẽ hình sao (Star tool).",
      "Công cụ bút vẽ Bezier (Draw Bezier curves and straight lines).",
      "Công cụ nhập văn bản (Text tool).",
      "Công cụ chọn màu (Dropper tool).",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_24",
    num: 24,
    question:
      "Điểm nút trơn (Smooth node) trên một đường cong Bezier có đặc điểm gì?",
    options: [
      "Hai tay cầm tiếp tuyến luôn thẳng hàng với nhau tạo nên đoạn cong mượt mà qua điểm nút.",
      "Không có tay cầm tiếp tuyến nên luôn tạo góc nhọn gấp khúc.",
      "Không thể di chuyển vị trí sau khi đã tạo ra.",
      "Chỉ xuất hiện trên hình chữ nhật chưa chuyển đổi sang Path.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_25",
    num: 25,
    question:
      "Sau khi áp dụng lệnh Text -> Put on Path để uốn chữ theo một đường cong, muốn ẩn đường cong đó mà vẫn giữ chữ uốn lượn, ta nên làm cách nào?",
    options: [
      "Nhấn phím Delete để xóa hẳn đường cong đi.",
      "Bỏ màu viền (Stroke = No paint) và màu tô (Fill = No paint) của đường cong.",
      "Chọn lệnh Text -> Remove from Path.",
      "Chọn lệnh Object -> Ungroup.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_26",
    num: 26,
    question:
      "Để tách một nhóm các đối tượng đã được gộp trước đó bằng lệnh Group, ta sử dụng lệnh nào?",
    options: [
      "Object -> Ungroup (hoặc Shift + Ctrl + G).",
      "Path -> Union.",
      "Path -> Intersection.",
      "Text -> Remove from Path.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_27",
    num: 27,
    question:
      "Để căn giữa một hình tròn vào chính giữa trang vẽ trong bảng Align and Distribute, tại mục \"Relative to\" ta nên chọn giá trị nào?",
    options: [
      "Last selected.",
      "Page (Trang vẽ).",
      "Biggest object.",
      "Smallest object.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_28",
    num: 28,
    question:
      "Muốn xuất bản vẽ từ Inkscape thành tệp ảnh điểm ảnh (.png) để chèn vào bài thuyết trình hoặc nộp bài, em chọn lệnh nào?",
    options: [
      "File -> Export (Export PNG Image).",
      "Edit -> Undo.",
      "Path -> Combine.",
      "Object -> Raise to top.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_29",
    num: 29,
    question:
      "Để thay đổi kích thước trang giấy vẽ (ví dụ khổ A4 ngang hoặc đặt kích thước theo pixel) trong Inkscape, ta mở hộp thoại nào?",
    options: [
      "File -> Document Properties.",
      "Object -> Fill and Stroke.",
      "Path -> Object to Path.",
      "Text -> Text and Font.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_30",
    num: 30,
    question:
      "Lệnh nào trong Inkscape giúp nhân đôi nhanh một đối tượng đang chọn đặt chồng ngay lên vị trí cũ?",
    options: [
      "Edit -> Duplicate (Ctrl + D).",
      "Object -> Group (Ctrl + G).",
      "File -> Save (Ctrl + S).",
      "Edit -> Select All (Ctrl + A).",
    ],
    correctIndex: 0,
  },

  // --- Chủ đề 3: Ngôn ngữ lập trình bậc cao & Python cơ bản (Câu 31 - 40) ---
  {
    id: "hk1_s2_mcq_31",
    num: 31,
    question:
      "Chương trình viết bằng ngôn ngữ lập trình bậc cao như Python cần có thành phần nào để máy tính có thể thực thi được?",
    options: [
      "Phần mềm thiết kế đồ họa Inkscape.",
      "Chương trình dịch (trình thông dịch / trình biên dịch).",
      "Trình duyệt web có kết nối mạng xã hội.",
      "Phần mềm nén tệp tin.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_32",
    num: 32,
    question:
      "Trong cửa sổ tương tác (Shell) của Python IDLE, dấu nhắc lệnh chuẩn báo hiệu Python sẵn sàng nhận câu lệnh là gì?",
    options: ["$>", ">>>", "-->", "###"],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_33",
    num: 33,
    question:
      "Trong Python IDLE, để chạy chương trình đang mở ở chế độ soạn thảo (Script Mode), em nhấn phím tắt nào?",
    options: ["F1", "F2", "F5", "F12"],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_34",
    num: 34,
    question:
      "Trong Python, tên biến nào sau đây là KHÔNG hợp lệ?",
    options: ["tong_diem", "_ket_qua", "diemTB10", "10a_diem"],
    correctIndex: 3,
  },
  {
    id: "hk1_s2_mcq_35",
    num: 35,
    question:
      "Danh sách nào sau đây chỉ gồm các từ khóa (keyword) hợp lệ được bảo lưu trong Python?",
    options: [
      "if, else, while, for",
      "print, diem, tong, a",
      "ten, tuoi, lop, truong",
      "x, y, z, sum_val",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_36",
    num: 36,
    question:
      "Trong Python, kiểu dữ liệu của kết quả phép chia `12 / 4` là kiểu gì?",
    options: [
      "int (số nguyên).",
      "float (số thực, kết quả 3.0).",
      "str (xâu ký tự).",
      "bool (kiểu logic).",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_37",
    num: 37,
    question:
      "Trong Python, phép toán tính lũy thừa $3^4$ được viết bằng biểu thức nào?",
    options: ["3 ^ 4", "3 * 4", "3 ** 4", "3 // 4"],
    correctIndex: 2,
  },
  {
    id: "hk1_s2_mcq_38",
    num: 38,
    question:
      "Trong Python, kết quả của phép chia lấy phần nguyên `23 // 6` và phép chia lấy phần dư `23 % 6` lần lượt là:",
    options: ["4 và 1", "3 và 5", "3.8 và 5", "5 và 3"],
    correctIndex: 1,
  },
  {
    id: "hk1_s2_mcq_39",
    num: 39,
    question:
      "Cho đoạn lệnh Python: `a = 4`, sau đó `b = a + 3`, tiếp theo `a = a * 2`. Giá trị của `a` và `b` sau khi chạy xong lần lượt là:",
    options: ["8 và 7", "8 và 11", "4 và 7", "6 và 9"],
    correctIndex: 0,
  },
  {
    id: "hk1_s2_mcq_40",
    num: 40,
    question:
      'Trong Python, kết quả xuất ra màn hình khi chạy lệnh `print("Py" * 3 + "10")` là:',
    options: ["Py310", "PyPyPy10", "Py Py Py 10", "Báo lỗi cú pháp."],
    correctIndex: 1,
  },
];

export const HK1_SET2_TRUE_FALSE_QUESTIONS: ExamTrueFalseQuestion[] = [
  {
    id: "hk1_s2_tf_1",
    num: 1,
    stem: "Cho các phát biểu sau về các loại phần mềm độc hại (Malware):",
    statements: [
      {
        key: "a",
        text: "Phần mềm quảng cáo (Adware) thường tự động hiển thị các cửa sổ quảng cáo gây phiền toái và có thể làm chậm thiết bị.",
        correct: true,
      },
      {
        key: "b",
        text: "Ransomware là phần mềm giúp tự động sao lưu và khôi phục dữ liệu miễn phí cho người dùng.",
        correct: false,
      },
      {
        key: "c",
        text: "Virus máy tính cần gắn mã độc vào một tệp hoặc chương trình vật chủ và lây lan khi người dùng kích hoạt tệp đó.",
        correct: true,
      },
      {
        key: "d",
        text: "Phần mềm gián điệp (Spyware) luôn thông báo rõ ràng cho người dùng mỗi khi gửi mật khẩu ra ngoài.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_2",
    num: 2,
    stem: "Cho các phát biểu sau về phòng chống mã độc và bảo vệ máy tính:",
    statements: [
      {
        key: "a",
        text: "Sao lưu dữ liệu quan trọng định kỳ ra ổ cứng ngoài hoặc lưu trữ đám mây giúp giảm thiểu thiệt hại nếu bị Ransomware tấn công.",
        correct: true,
      },
      {
        key: "b",
        text: "Quét virus cho USB lạ trước khi mở các tệp bên trong là thói quen an toàn cần thiết.",
        correct: true,
      },
      {
        key: "c",
        text: "Chỉ cần cài đặt phần mềm diệt virus một lần duy nhất và không bao giờ cần cập nhật dữ liệu nhận diện mới.",
        correct: false,
      },
      {
        key: "d",
        text: "Tải phần mềm từ trang web chính thức của nhà phát triển giúp giảm nguy cơ dính Trojan horse.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_3",
    num: 3,
    stem: "Cho các nhận định sau về bảo mật tài khoản và lừa đảo trực tuyến (Phishing):",
    statements: [
      {
        key: "a",
        text: "Lừa đảo trực tuyến (Phishing) thường giả mạo email hoặc trang web ngân hàng, trường học để dụ người dùng nhập mật khẩu và mã OTP.",
        correct: true,
      },
      {
        key: "b",
        text: "Nên cung cấp mã OTP gửi về điện thoại cho người lạ tự xưng là nhân viên hỗ trợ kỹ thuật để mở khóa tài khoản.",
        correct: false,
      },
      {
        key: "c",
        text: "Đăng xuất khỏi tài khoản sau khi sử dụng xong máy tính ở phòng thực hành giúp tránh bị người khác truy cập trái phép.",
        correct: true,
      },
      {
        key: "d",
        text: "Kiểm tra kỹ tên miền (địa chỉ URL) của trang web trước khi đăng nhập giúp nhận diện trang web giả mạo.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_4",
    num: 4,
    stem: "Cho các phát biểu sau về khai thác Internet trong học tập:",
    statements: [
      {
        key: "a",
        text: "Các nền tảng học trực tuyến và kho học liệu số hỗ trợ học sinh ôn tập linh hoạt theo tốc độ tiếp thu của bản thân.",
        correct: true,
      },
      {
        key: "b",
        text: "Khi tra cứu kiến thức trên Internet, học sinh nên đối chiếu từ nhiều nguồn đáng tin cậy (như SGK, trang giáo dục chính thống).",
        correct: true,
      },
      {
        key: "c",
        text: "Công cụ dịch tự động luôn dịch chính xác 100% mọi ngữ cảnh chuyên ngành mà không cần người học kiểm tra lại.",
        correct: false,
      },
      {
        key: "d",
        text: "Việc đặt cụm từ cần tìm trong dấu ngoặc kép giúp máy tìm kiếm trả về kết quả chứa chính xác cụm từ đó.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_5",
    num: 5,
    stem: "Cho các phát biểu sau về bản quyền và quyền sở hữu trí tuệ trong môi trường số:",
    statements: [
      {
        key: "a",
        text: "Tác phẩm số (hình ảnh, âm nhạc, bài viết, mã nguồn phần mềm) đều được pháp luật bảo hộ quyền tác giả.",
        correct: true,
      },
      {
        key: "b",
        text: "Quyền nhân thân cho phép tác giả bảo vệ sự toàn vẹn của tác phẩm, không cho người khác xuyên tạc làm phương hại danh dự.",
        correct: true,
      },
      {
        key: "c",
        text: "Sao chép và bán lại phần mềm có bản quyền của người khác khi chưa xin phép là hành vi hợp pháp.",
        correct: false,
      },
      {
        key: "d",
        text: "Một hình ảnh không ghi dòng chữ bản quyền trên Internet nghĩa là mọi người được tùy ý nhận là của mình.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_6",
    num: 6,
    stem: "Cho các phát biểu sau về đạo đức và pháp luật khi giao tiếp trên không gian mạng:",
    statements: [
      {
        key: "a",
        text: "Bắt nạt trực tuyến (cyberbullying) có thể gây tổn thương tâm lý nghiêm trọng và bị xử lý theo quy định pháp luật.",
        correct: true,
      },
      {
        key: "b",
        text: "Trích dẫn nguồn gốc rõ ràng khi sử dụng tư liệu của người khác là biểu hiện của tính trung thực trong học thuật.",
        correct: true,
      },
      {
        key: "c",
        text: "Sử dụng tài khoản ẩn danh trên mạng xã hội giúp người dùng không bao giờ bị cơ quan chức năng truy vết nếu vi phạm pháp luật.",
        correct: false,
      },
      {
        key: "d",
        text: "Bảo mật thông tin cá nhân của bản thân và không xâm phạm quyền riêng tư của người khác là trách nhiệm của mỗi công dân số.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_7",
    num: 7,
    stem: "Cho các nhận định sau về phần mềm nguồn mở và phần mềm thương mại:",
    statements: [
      {
        key: "a",
        text: "Phần mềm thương mại thường đóng kín mã nguồn và người dùng cần mua giấy phép (license) để sử dụng hợp pháp.",
        correct: true,
      },
      {
        key: "b",
        text: "Inkscape, GIMP và LibreOffice là các ví dụ về phần mềm nguồn mở được sử dụng rộng rãi.",
        correct: true,
      },
      {
        key: "c",
        text: "Phần mềm nguồn mở không cho phép cộng đồng lập trình viên tham gia sửa lỗi hay cải tiến tính năng.",
        correct: false,
      },
      {
        key: "d",
        text: "Người dùng phần mềm nguồn mở vẫn cần tuân thủ các điều khoản của giấy phép nguồn mở đi kèm (như GNU GPL, MIT).",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_8",
    num: 8,
    stem: "Cho các phát biểu sau về đồ họa vectơ và đồ họa điểm ảnh:",
    statements: [
      {
        key: "a",
        text: "Đồ họa vectơ rất phù hợp để thiết kế logo, biểu trưng, sơ đồ kỹ thuật cần in ấn ở nhiều kích thước khác nhau.",
        correct: true,
      },
      {
        key: "b",
        text: "Các định dạng ảnh phổ biến của đồ họa điểm ảnh (raster) gồm PNG, JPG, BMP.",
        correct: true,
      },
      {
        key: "c",
        text: "Khi thu nhỏ hoặc phóng to tệp ảnh SVG trong Inkscape, dung lượng tệp sẽ tăng lên gấp 10 lần.",
        correct: false,
      },
      {
        key: "d",
        text: "Đồ họa điểm ảnh thể hiện tốt các chi tiết chuyển màu tự nhiên phức tạp như ảnh chụp phong cảnh, chân dung.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_9",
    num: 9,
    stem: "Cho các phát biểu sau về thao tác với đối tượng trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Phím tắt Ctrl + D dùng để nhân bản (Duplicate) đối tượng đang được chọn.",
        correct: true,
      },
      {
        key: "b",
        text: "Lệnh Raise to top đưa đối tượng đang chọn lên lớp trên cùng.",
        correct: true,
      },
      {
        key: "c",
        text: "Khi kéo mũi tên ở góc đối tượng bằng công cụ Select mà không giữ Ctrl, hình luôn tự động giữ nguyên tỉ lệ gốc.",
        correct: false,
      },
      {
        key: "d",
        text: "Trong Inkscape không thể hoàn tác (Undo) thao tác vừa làm sai.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_10",
    num: 10,
    stem: "Cho các nhận định sau về màu tô (Fill), màu viền (Stroke) và độ mờ đục trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Nhấp chuột trái trực tiếp vào một ô màu trên bảng màu đáy màn hình sẽ đổi màu tô (Fill) của đối tượng đang chọn.",
        correct: true,
      },
      {
        key: "b",
        text: "Thẻ Stroke style trong bảng Fill and Stroke cho phép chỉnh độ dày nét viền và chọn kiểu nét đứt.",
        correct: true,
      },
      {
        key: "c",
        text: "Nếu đặt Opacity = 100%, đối tượng sẽ trở nên trong suốt hoàn toàn và biến mất khỏi trang vẽ.",
        correct: false,
      },
      {
        key: "d",
        text: "Có thể vừa bỏ màu tô (Fill = No paint) vừa giữ nguyên màu viền (Stroke) để tạo khung rỗng.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_11",
    num: 11,
    stem: "Cho các phát biểu sau về các phép ghép hình (Path operations) trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Để tạo hình lưỡi liềm từ hai hình tròn chồng nhau, ta có thể sử dụng phép trừ (Path -> Difference).",
        correct: true,
      },
      {
        key: "b",
        text: "Phép hợp (Union) tạo ra đối tượng mới mang màu sắc của hình nằm ở lớp dưới cùng.",
        correct: true,
      },
      {
        key: "c",
        text: "Phép chia (Division) và phép trừ (Difference) cho kết quả hoàn toàn giống hệt nhau trong mọi trường hợp.",
        correct: false,
      },
      {
        key: "d",
        text: "Phép giao (Intersection) chỉ giữ lại phần diện tích chồng lấn chung giữa hai đối tượng.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_12",
    num: 12,
    stem: "Cho các nhận định sau về tô màu chuyển tiếp (Gradient) trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Gradient tuyến tính (Linear gradient) chuyển màu dọc theo một đoạn thẳng nối các điểm dừng màu.",
        correct: true,
      },
      {
        key: "b",
        text: "Gradient tỏa tròn (Radial gradient) thường dùng để tạo hiệu ứng ánh sáng hoặc khối cầu nổi 3D.",
        correct: true,
      },
      {
        key: "c",
        text: "Trong Inkscape, mỗi dải màu Gradient chỉ được chứa tối đa đúng 2 màu, không thể thêm màu thứ 3.",
        correct: false,
      },
      {
        key: "d",
        text: "Ta có thể áp dụng tô màu Gradient cho cả phần nền (Fill) và đường viền (Stroke) của đối tượng.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_13",
    num: 13,
    stem: "Cho các phát biểu sau về vẽ đường cong Bezier và chỉnh sửa nút trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Khi dùng công cụ Node tool (F2), ta có thể thêm nút mới, xóa nút thừa hoặc chuyển đoạn thẳng thành đoạn cong.",
        correct: true,
      },
      {
        key: "b",
        text: "Với nút góc (Corner node), hai tay cầm tiếp tuyến có thể điều chỉnh độc lập để tạo góc nhọn.",
        correct: true,
      },
      {
        key: "c",
        text: "Để chỉnh sửa từng điểm nút tự do của một hình elip, ta cần chuyển nó sang dạng đường bằng lệnh Path -> Object to Path.",
        correct: true,
      },
      {
        key: "d",
        text: "Công cụ Bezier chỉ vẽ được các đoạn thẳng gấp khúc chứ không vẽ được đường cong.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_14",
    num: 14,
    stem: "Cho các nhận định sau về văn bản (Text) trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Công cụ Text tool (F8) cho phép nhập chữ, chọn phông chữ, cỡ chữ và căn lề văn bản.",
        correct: true,
      },
      {
        key: "b",
        text: "Lệnh Text -> Put on Path giúp uốn dòng văn bản chạy dọc theo một đường cong hoặc hình tròn.",
        correct: true,
      },
      {
        key: "c",
        text: "Sau khi đã chuyển văn bản thành đối tượng đường (Path -> Object to Path), ta vẫn có thể dùng công cụ Text tool gõ sửa lại chính tả bình thường.",
        correct: false,
      },
      {
        key: "d",
        text: "Để giữ chữ uốn cong mà không hiển thị đường dẫn, ta bỏ màu tô và màu viền của đường dẫn thay vì xóa nó.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_15",
    num: 15,
    stem: "Cho các nhận định sau về căn chỉnh, nhóm đối tượng và xuất tệp trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Nhóm các đối tượng bằng Ctrl + G giúp di chuyển, phóng to hoặc thu nhỏ đồng bộ cả cụm hình.",
        correct: true,
      },
      {
        key: "b",
        text: "Lệnh Object -> Ungroup cho phép tách nhóm để chỉnh sửa lại từng đối tượng thành phần bên trong.",
        correct: true,
      },
      {
        key: "c",
        text: "Định dạng mặc định lưu bản vẽ gốc của Inkscape là .svg.",
        correct: true,
      },
      {
        key: "d",
        text: "Tệp ảnh xuất ra dạng .png vẫn lưu giữ đầy đủ cấu trúc đường cong vectơ để sửa lại các điểm nút.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_16",
    num: 16,
    stem: "Cho các nhận định sau về ngôn ngữ lập trình Python và môi trường IDLE:",
    statements: [
      {
        key: "a",
        text: "Python là ngôn ngữ lập trình bậc cao, cú pháp ngắn gọn, dễ đọc và chạy được trên nhiều hệ điều hành khác nhau.",
        correct: true,
      },
      {
        key: "b",
        text: "Chế độ tương tác (Interactive mode) thực thi ngay từng câu lệnh sau khi nhấn Enter, tiện để thử nghiệm nhanh.",
        correct: true,
      },
      {
        key: "c",
        text: "Tệp mã nguồn Python lưu từ Script mode có phần mở rộng mặc định là .docx.",
        correct: false,
      },
      {
        key: "d",
        text: "Để chạy một chương trình Python dài nhiều dòng và lưu lại sử dụng nhiều lần, ta nên viết ở chế độ soạn thảo (Script mode).",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_s2_tf_17",
    num: 17,
    stem: "Cho các phát biểu sau về cú pháp và chú thích trong Python:",
    statements: [
      {
        key: "a",
        text: "Mọi nội dung nằm sau dấu # trên cùng một dòng là chú thích và bị trình thông dịch Python bỏ qua.",
        correct: true,
      },
      {
        key: "b",
        text: "Thụt đầu dòng (indentation) sai quy cách trong Python sẽ gây ra lỗi IndentationError.",
        correct: true,
      },
      {
        key: "c",
        text: "Lệnh print() dùng để hiển thị thông tin hoặc kết quả tính toán ra màn hình.",
        correct: true,
      },
      {
        key: "d",
        text: "Trong Python, dấu // được dùng để viết ghi chú (comment) ở đầu dòng.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_18",
    num: 18,
    stem: "Cho các phát biểu sau về biến và quy tắc đặt tên biến trong Python:",
    statements: [
      {
        key: "a",
        text: "Tên biến `so_hoc_sinh` và `_dem1` đều là các tên biến hợp lệ trong Python.",
        correct: true,
      },
      {
        key: "b",
        text: "Trong Python, tên biến `diem` và `Diem` là hai biến hoàn toàn khác nhau do phân biệt chữ hoa/thường.",
        correct: true,
      },
      {
        key: "c",
        text: "Ta có thể đặt tên biến là `for` hoặc `if` vì đây là các từ ngắn gọn, dễ nhớ.",
        correct: false,
      },
      {
        key: "d",
        text: "Tên biến `chieu-rong` (có dấu gạch ngang) là tên biến hợp lệ trong Python.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_19",
    num: 19,
    stem: "Cho các phát biểu sau về phép toán số học trong Python:",
    statements: [
      {
        key: "a",
        text: "Kết quả của biểu thức `2 + 3 * 4` trong Python là `14`.",
        correct: true,
      },
      {
        key: "b",
        text: "Kết quả của `23 // 6` là `3` và `23 % 6` là `5`.",
        correct: true,
      },
      {
        key: "c",
        text: "Kết quả của `2 ** 4` là `16`.",
        correct: true,
      },
      {
        key: "d",
        text: "Phép chia `15 / 3` trong Python trả về số nguyên `5` (kiểu int).",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_s2_tf_20",
    num: 20,
    stem: "Cho các nhận định sau về câu lệnh gán và phép toán trên xâu ký tự trong Python:",
    statements: [
      {
        key: "a",
        text: "Sau khi chạy `x = 6` rồi `x = x * 2 - 4`, giá trị cuối cùng của `x` là `8`.",
        correct: true,
      },
      {
        key: "b",
        text: 'Biểu thức `"Tin" + "10"` cho kết quả là xâu `"Tin10"`.',
        correct: true,
      },
      {
        key: "c",
        text: 'Biểu thức `"Ha" * 3` cho kết quả là xâu `"HaHaHa"`.',
        correct: true,
      },
      {
        key: "d",
        text: "Câu lệnh gán `10 = x` là câu lệnh gán hợp lệ để gán giá trị 10 cho biến x trong Python.",
        correct: false,
      },
    ],
  },
];
