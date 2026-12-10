/**
 * Đề cương ôn tập Kiểm tra Học kì I - Môn Tin học 10
 * - Phần I: 40 câu Trắc nghiệm nhiều lựa chọn (1 đáp án đúng)
 * - Phần II: 20 câu Trắc nghiệm Đúng - Sai (mỗi câu 4 mệnh đề a, b, c, d = 80 ý)
 * Lưu trữ tĩnh trên client (0 lượt đọc/ghi Firebase).
 */

export interface ExamMcqQuestion {
  id: string;
  num: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number; // 0=A, 1=B, 2=C, 3=D
}

export interface ExamTrueFalseStatement {
  key: "a" | "b" | "c" | "d";
  text: string;
  correct: boolean; // true = Đúng, false = Sai
}

export interface ExamTrueFalseQuestion {
  id: string;
  num: number;
  stem: string;
  statements: [
    ExamTrueFalseStatement,
    ExamTrueFalseStatement,
    ExamTrueFalseStatement,
    ExamTrueFalseStatement
  ];
}

export const HK1_EXAM_TITLE = "ĐỀ CƯƠNG ÔN TẬP KIỂM TRA HỌC KÌ I — TIN HỌC 10";

export const HK1_MCQ_QUESTIONS: ExamMcqQuestion[] = [
  {
    id: "hk1_mcq_1",
    num: 1,
    question:
      "Loại phần mềm độc hại nào có khả năng tự động lây lan và nhân bản qua mạng mà không cần gắn vào tệp chủ, lợi dụng lỗ hổng của hệ điều hành?",
    options: [
      "Sâu máy tính (Worm).",
      "Phần mềm gián điệp (Spyware).",
      "Ngựa Troy (Trojan horse).",
      "Phần mềm quảng cáo (Adware).",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_2",
    num: 2,
    question:
      "Phần mềm độc hại bí mật ghi lại thao tác bàn phím và chụp ảnh màn hình để thu thập mật khẩu thuộc loại:",
    options: [
      "Phần mềm tống tiền mã hóa dữ liệu.",
      "Sâu máy tính phá hủy hệ điều hành.",
      "Phần mềm gián điệp theo dõi người dùng.",
      "Chương trình quảng cáo tự động mở web.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_mcq_3",
    num: 3,
    question:
      "Điểm khác biệt cơ bản về cơ chế lây nhiễm giữa Virus máy tính và Trojan horse là:",
    options: [
      "Virus tự lây qua tệp khác, còn Trojan giả dạng phần mềm hợp pháp dễ lừa cài đặt.",
      "Virus chỉ lây qua cổng USB, còn Trojan chỉ lây nhiễm qua các đường liên kết mạng.",
      "Virus không làm hỏng dữ liệu, còn Trojan luôn xóa sạch hệ thống tệp trong máy tính.",
      "Virus là chương trình hoàn chỉnh, tự nhân bản độc lập, còn Trojan bắt buộc phải gắn mã vào hệ điều hành máy.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_4",
    num: 4,
    question:
      "Thói quen nào sau đây giúp hạn chế tối đa nguy cơ bị lây nhiễm mã độc khi sử dụng Internet?",
    options: [
      "Không nhấp vào các liên kết đáng ngờ và không tải tệp đính kèm trong thư điện tử lạ.",
      "Sử dụng các bản phần mềm bẻ khóa tải về từ các trang mạng chia sẻ không rõ nguồn gốc.",
      "Tắt tính năng tự động cập nhật hệ điều hành để tránh máy tính bị khởi động lại đột ngột.",
      "Đặt mật khẩu tài khoản rất ngắn và đơn giản để tránh tình trạng bị quên khi đăng nhập.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_5",
    num: 5,
    question:
      "Trong công cụ Google Dịch, biểu tượng hình micrô (microphone) có chức năng gì?",
    options: [
      "Nhập dữ liệu cần dịch trực tiếp bằng giọng nói của người dùng.",
      "Phát âm to đoạn văn bản sau khi đã hoàn thành việc dịch thuật.",
      "Tăng âm lượng tối đa cho hệ thống loa ngoài của máy vi tính.",
      "Ghi âm và lưu đoạn âm thanh thành một tệp nghe nhạc trên máy.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_6",
    num: 6,
    question:
      "Lợi ích lớn nhất của việc khai thác các kho học liệu số trực tuyến (như igiaoduc.vn) đối với học sinh là:",
    options: [
      "Tiếp cận nguồn bài giảng, học liệu chuẩn hóa và tự học mọi lúc, mọi nơi.",
      "Tự động hoàn thành các bài tập về nhà mà người học không cần phải tư duy.",
      "Cho phép chỉnh sửa nội dung bài giảng của thầy cô theo ý thích của cá nhân.",
      "Thay thế hoàn toàn mọi hoạt động tương tác thực tế giữa học sinh và thầy cô.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_7",
    num: 7,
    question:
      "Hành vi nào sau đây là vi phạm đạo đức và pháp luật khi tham gia mạng xã hội?",
    options: [
      "Tự ý đăng tải hình ảnh riêng tư và thông tin cá nhân của người khác khi chưa được phép.",
      "Chia sẻ thông tin bài giảng chính thống từ trang cổng thông tin của ngành giáo dục.",
      "Sử dụng ảnh chụp bản thân để làm ảnh đại diện cho tài khoản cá nhân trên mạng xã hội.",
      "Nhắn tin thảo luận bài tập nhóm và chúc mừng sinh nhật bạn bè trong danh bạ lớp học.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_8",
    num: 8,
    question:
      "Bản quyền của một sản phẩm phần mềm tin học bao gồm những nhóm quyền cơ bản nào?",
    options: [
      "Quyền nhân thân của tác giả và quyền tài sản của chủ sở hữu.",
      "Quyền sở hữu trang thiết bị và quyền khai thác phần cứng máy.",
      "Quyền chỉnh sửa cấu trúc tệp và quyền kiểm tra hệ thống mạng.",
      "Quyền cấp chứng chỉ đào tạo và quyền bảo hành thiết bị định kỳ.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_9",
    num: 9,
    question:
      "Quyền nhân thân của tác giả đối với tác phẩm số bao gồm quyền nào sau đây?",
    options: [
      "Đặt tên cho tác phẩm, đứng tên thật hoặc bút danh trên tác phẩm số.",
      "Bán tác phẩm cho các tổ chức khác để thu tiền bản quyền thương mại.",
      "Tặng quyền khai thác tài chính tác phẩm cho người thân trong gia đình.",
      "Cho thuê tác phẩm để các doanh nghiệp sử dụng trong việc kinh doanh.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_10",
    num: 10,
    question:
      "Hành vi tải và cài đặt các phần mềm thương mại đã bị bẻ khóa (crack) là hành vi:",
    options: [
      "Vi phạm quyền tác giả và quyền tài sản của chủ sở hữu phần mềm.",
      "Hoàn toàn hợp pháp vì chỉ nhằm phục vụ cho mục đích tự học tập cá nhân.",
      "Đáng được khuyến khích nhằm thúc đẩy việc chia sẻ tri thức cho xã hội.",
      "Trái với quy định đạo đức nhưng không bị điều chỉnh bởi luật pháp hiện hành.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_11",
    num: 11,
    question:
      "Khi sử dụng lại tư liệu hình ảnh hoặc bài viết từ Internet vào bài thuyết trình học tập, em cần:",
    options: [
      "Trích dẫn rõ tên tác giả và đường dẫn nguồn gốc xuất xứ của tài liệu gốc.",
      "Cắt bỏ chữ ký nhận diện tác giả để hình ảnh trình chiếu trông đẹp mắt hơn.",
      "Tự nhận toàn bộ nội dung do chính mình tạo ra để nâng cao điểm đánh giá.",
      "Làm nhòe hoặc bóp méo hình ảnh gốc để người theo dõi không nhận ra tài liệu.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_12",
    num: 12,
    question:
      "Đặc điểm nổi bật nhất của hình ảnh đồ họa vectơ khi thực hiện phóng to là:",
    options: [
      "Các đường nét hình ảnh vẫn giữ nguyên độ mịn màng và sắc nét.",
      "Toàn bộ hình ảnh bị vỡ hạt và các chi tiết bị mờ nhạt rõ rệt.",
      "Màu sắc các chi tiết bị nhòe và biến đổi sang mảng màu khác.",
      "Dung lượng của tệp lưu trữ tự động gia tăng lên gấp nhiều lần.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_13",
    num: 13,
    question:
      "Trong Inkscape, khu vực chính giữa màn hình hiển thị trang vẽ thiết kế được gọi là:",
    options: [
      "Thanh điều khiển thuộc tính.",
      "Bảng điều khiển màu vẽ mẫu.",
      "Vùng làm việc (trang đồ họa).",
      "Hộp công cụ chức năng chính.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_mcq_14",
    num: 14,
    question:
      "Thanh công cụ hiển thị các thông số thuộc tính tùy chọn của công cụ đang làm việc trong Inkscape là:",
    options: [
      "Thanh điều khiển thuộc tính (Tool Controls bar).",
      "Bảng điều khiển mẫu màu vẽ (Color Palette bar).",
      "Thanh bảng chọn hệ thống tệp (Menu bar window).",
      "Hộp công cụ chức năng chính (Toolbox panel).",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_15",
    num: 15,
    question:
      "Khi nháy chuột lần thứ hai vào một đối tượng đang chọn bằng công cụ Select, các mũi tên quanh đối tượng sẽ chuyển sang chức năng:",
    options: [
      "Xoay tròn và làm nghiêng đối tượng đồ họa.",
      "Phóng to và thu nhỏ kích thước của đối tượng.",
      "Tách rời đối tượng thành hai phần hoàn toàn.",
      "Thiết lập độ mờ đục trong suốt cho đối tượng.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_16",
    num: 16,
    question:
      "Muốn đưa một đối tượng đồ họa bị che khuất xuống dưới cùng của các lớp vẽ, em chọn:",
    options: [
      "Lệnh Lower (thấp hơn) to bottom trong bảng chọn Object.",
      "Lệnh Raise (nâng lên) to top trong bảng chọn Object.",
      "Lệnh Lower one step trong bảng chọn Object.",
      "Lệnh Raise one step trong bảng chọn Object.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_17",
    num: 17,
    question:
      "Khi vẽ hình chữ nhật trong Inkscape, điểm điều khiển hình tròn nhỏ ở góc trên bên phải dùng để:",
    options: [
      "Điều chỉnh độ bo tròn của bốn góc hình.",
      "Thay đổi độ dài chiều rộng của hình vẽ.",
      "Thay đổi độ dài chiều cao của hình vẽ.",
      "Xác định tâm quay của hình chữ nhật.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_18",
    num: 18,
    question:
      "Trong bảng Fill and Stroke, biểu tượng dấu X đỏ (No paint) tại thẻ Fill có ý nghĩa gì?",
    options: [
      "Tô diện tích đối tượng bằng màu trắng đơn sắc.",
      "Bỏ màu tô, làm phần bên trong hoàn toàn trong suốt.",
      "Tô dải màu chuyển tiếp từ tâm tỏa đều ra ngoài.",
      "Khôi phục lại mẫu màu mặc định ban đầu của tệp.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_mcq_19",
    num: 19,
    question:
      "Để đổi màu tô (Fill) cho hình vẽ bằng Bảng màu ở đáy màn hình, em thực hiện:",
    options: [
      "Nhấn giữ phím Ctrl và nhấp chuột trái vào ô màu cần chọn.",
      "Nhấn giữ phím Alt và nhấp chuột trái vào ô màu cần chọn.",
      "Nhấp chuột trái trực tiếp một lần vào ô màu cần thiết lập.",
      "Nhấn giữ phím Shift và nhấp chuột trái vào ô màu cần chọn.",
    ],
    correctIndex: 2,
  },
  {
    id: "hk1_mcq_20",
    num: 20,
    question:
      "Để đổi màu viền (Stroke) cho hình vẽ bằng Bảng màu ở đáy màn hình, em thực hiện:",
    options: [
      "Nhấn giữ phím Ctrl và nhấp chuột trái vào ô màu cần chọn.",
      "Nhấn giữ phím Alt và nhấp chuột trái vào ô màu cần chọn.",
      "Nhấp chuột trái trực tiếp một lần vào ô màu cần thiết lập.",
      "Nhấn giữ phím Shift và nhấp chuột trái vào ô màu cần chọn.",
    ],
    correctIndex: 3,
  },
  {
    id: "hk1_mcq_21",
    num: 21,
    question:
      "Kết quả của phép hợp (Path -> Union) giữa hai đối tượng hình vẽ đang chọn là:",
    options: [
      "Gộp chung diện tích của hai hình thành một đối tượng duy nhất mang màu hình lớp dưới.",
      "Cắt bỏ toàn bộ phần diện tích chung của hai hình và chỉ giữ lại diện tích riêng biệt.",
      "Lấy hình nằm ở lớp dưới trừ đi phần diện tích bị hình nằm ở lớp trên che khuất đi.",
      "Chỉ giữ lại phần diện tích giao nhau của hai hình và xóa bỏ tất cả các phần nằm ngoài.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_22",
    num: 22,
    question:
      "Kết quả của phép giao (Path -> Intersection) giữa hai đối tượng hình vẽ là:",
    options: [
      "Chỉ giữ lại phần diện tích chung của hai hình và xóa bỏ toàn bộ phần nằm ngoài.",
      "Gộp chung toàn bộ phần diện tích của cả hai hình lại thành một đối tượng duy nhất.",
      "Lấy phần hình ở lớp dưới trừ đi phần diện tích bị hình ở lớp trên che khuất.",
      "Giữ lại phần diện tích riêng của hai hình và loại bỏ phần diện tích giao nhau.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_23",
    num: 23,
    question:
      "Muốn chuyển một hình khối cơ bản thành đối tượng dạng đường nét tự do, em chọn lệnh:",
    options: [
      "Chọn lệnh Object to Path trong bảng chọn Path.",
      "Chọn lệnh Transform trong bảng chọn Path.",
      "Chọn lệnh Put on Path trong bảng chọn Path.",
      "Chọn lệnh Combine trong bảng chọn Path.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_24",
    num: 24,
    question:
      "Công cụ nào sau đây chuyên dùng để tinh chỉnh các điểm nút và tiếp tuyến của đối tượng đường?",
    options: [
      "Công cụ chọn đối tượng (Select tool).",
      "Công cụ chỉnh nút (Node tool).",
      "Công cụ nhập văn bản (Text tool).",
      "Công cụ vẽ hình elip (Ellipse tool).",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_mcq_25",
    num: 25,
    question:
      "Trên một đoạn cong Bezier, các tiếp tuyến điều khiển có chốt tròn ở đầu dùng để:",
    options: [
      "Điều chỉnh hướng uốn và độ cong của đoạn nét nối liền với điểm nút.",
      "Xóa bỏ hoàn toàn điểm nút đang liên kết ra khỏi đối tượng đường nét.",
      "Đổi màu vẽ của đường nét thành dải màu chuyển tiếp đa sắc tự do.",
      "Nối hai đầu mút hở lại với nhau để tạo thành một đường khép kín.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_26",
    num: 26,
    question:
      "Để đưa một đoạn văn bản uốn lượn bám dọc theo một đường cong đã vẽ, thao tác đúng là:",
    options: [
      "Chọn văn bản và đường dẫn, sau đó chọn lệnh Text -> Put on Path.",
      "Chọn đường dẫn trước rồi gõ trực tiếp chữ lên trên đường biên nét vẽ đó.",
      "Nhóm văn bản và đường dẫn lại với nhau rồi chọn lệnh Path -> Combine.",
      "Chuyển văn bản thành đối tượng đường rồi kéo chuột đặt lên trên đường cong.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_27",
    num: 27,
    question:
      "Muốn tách dòng chữ uốn lượn ra khỏi đường dẫn để trở lại trạng thái văn bản thẳng ban đầu, ta chọn:",
    options: [
      "Chọn lệnh Text -> Remove from Path.",
      "Chọn lệnh Path -> Object to Path.",
      "Chọn lệnh Object -> Ungroup.",
      "Chọn lệnh Path -> Break Apart.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_28",
    num: 28,
    question:
      "Để nhóm nhiều đối tượng đồ họa đang chọn lại với nhau thành một khối thống nhất, ta chọn:",
    options: [
      "Chọn lệnh Group trong bảng chọn Object (hoặc nhấn Ctrl + G).",
      "Chọn lệnh Combine trong bảng chọn Path.",
      "Chọn lệnh Union trong bảng chọn Path.",
      "Chọn lệnh Align and Distribute trong Object.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_29",
    num: 29,
    question:
      "Để căn chỉnh các đối tượng đồ họa thẳng hàng hoặc cách đều nhau, em sử dụng bảng điều khiển:",
    options: [
      "Bảng Align and Distribute.",
      "Bảng Fill and Stroke.",
      "Bảng Transform.",
      "Bảng Document Properties.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_30",
    num: 30,
    question: "File thiết kế trong phần mềm Inkscape có phần mở rộng là gì?",
    options: [".html.", ".png.", ".svg.", ".gif."],
    correctIndex: 2,
  },
  {
    id: "hk1_mcq_31",
    num: 31,
    question:
      "Đặc điểm nổi bật của ngôn ngữ lập trình bậc cao (như Python) là:",
    options: [
      "Câu lệnh gần gũi với ngôn ngữ tự nhiên và độc lập với phần cứng của các loại máy tính.",
      "Sử dụng trực tiếp các dãy bit nhị phân gồm các số 0 và 1 để người dùng trực tiếp viết lệnh.",
      "Chỉ có thể chạy được trên các dòng máy chủ chuyên dụng có cấu hình rất cao.",
      "Máy tính có thể hiểu và thực thi trực tiếp các câu lệnh mà không cần chương trình dịch.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_32",
    num: 32,
    question:
      "Môi trường phát triển tích hợp mặc định đi kèm khi cài đặt Python có tên gọi là:",
    options: [
      "PyCharm Community.",
      "IDLE.",
      "Visual Studio Code.",
      "Jupyter Notebook.",
    ],
    correctIndex: 1,
  },
  {
    id: "hk1_mcq_33",
    num: 33,
    question:
      "Chế độ gõ lệnh trực tiếp (Interactive Mode) của Python thường được sử dụng hiệu quả khi:",
    options: [
      "Cần kiểm tra nhanh kết quả của một biểu thức toán học hoặc chạy thử câu lệnh đơn lẻ.",
      "Cần xây dựng các phần mềm ứng dụng lớn gồm hàng nghìn dòng lệnh có cấu trúc phức tạp.",
      "Cần lưu trữ mã nguồn thành tệp chương trình để chuyển giao cho người khác sử dụng lại.",
      "Cần tạo ra các giao diện đồ họa hoàn chỉnh cho người dùng tương tác trong thực tế.",
    ],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_34",
    num: 34,
    question:
      "Trong cửa sổ soạn thảo của Python, tệp chương trình sau khi viết xong được lưu mặc định với phần mở rộng là:",
    options: [".doc", ".txt", ".py", ".exe"],
    correctIndex: 2,
  },
  {
    id: "hk1_mcq_35",
    num: 35,
    question:
      "Trong Python, kí hiệu nào sau đây được dùng ở đầu dòng để viết một dòng chú thích (ghi chú)?",
    options: ["//", "#", "/*", "--"],
    correctIndex: 1,
  },
  {
    id: "hk1_mcq_36",
    num: 36,
    question:
      "Trong ngôn ngữ Python, tên biến nào sau đây là hợp lệ theo đúng quy tắc đặt tên?",
    options: ["chieu_dai", "2_chieu_dai", "chieu dai", "chieu-dai"],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_37",
    num: 37,
    question:
      "Tên nào sau đây là từ khóa (keyword) được bảo lưu riêng trong Python và không được dùng để đặt tên biến?",
    options: ["if", "diem", "tong", "so_luong"],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_38",
    num: 38,
    question:
      "Trong Python, kết quả của phép chia lấy phần nguyên 19 // 5 và phép chia lấy phần dư 19 % 5 lần lượt là:",
    options: ["3 và 4", "3.8 và 4", "4 và 3", "3 và 0.8"],
    correctIndex: 0,
  },
  {
    id: "hk1_mcq_39",
    num: 39,
    question:
      "Cho đoạn lệnh Python: x = 10 tiếp theo là x = x * 2 + 5. Giá trị cuối cùng của biến x là:",
    options: ["10", "20", "25", "70"],
    correctIndex: 2,
  },
  {
    id: "hk1_mcq_40",
    num: 40,
    question:
      'Trong Python, kết quả xuất ra màn hình khi chạy lệnh print("Hoc" + "Tin" * 2) là:',
    options: [
      "HocTinTin",
      "HocTin2",
      "Hoc Tin Tin",
      "Báo lỗi vì không thể cộng và nhân xâu kí tự.",
    ],
    correctIndex: 0,
  },
];

export const HK1_TRUE_FALSE_QUESTIONS: ExamTrueFalseQuestion[] = [
  {
    id: "hk1_tf_1",
    num: 1,
    stem: "Cho các phát biểu sau về các loại phần mềm độc hại (Malware) trên mạng máy tính:",
    statements: [
      {
        key: "a",
        text: "Sâu máy tính (Worm) lây lan chủ yếu bằng cách lợi dụng các lỗ hổng bảo mật mạng và dịch vụ thư điện tử để tự nhân bản phát tán sang máy tính khác mà không cần gắn vào tệp khác.",
        correct: true,
      },
      {
        key: "b",
        text: "Ngựa Troy (Trojan horse) là loại mã độc luôn tự nhân bản với tốc độ rất nhanh để làm tê liệt đường truyền mạng Internet của người sử dụng.",
        correct: false,
      },
      {
        key: "c",
        text: "Phần mềm gián điệp (Spyware) bí mật cài đặt trên thiết bị người dùng nhằm theo dõi hoạt động và thu thập thông tin nhạy cảm.",
        correct: true,
      },
      {
        key: "d",
        text: "Virus máy tính có thể tự hoạt động và lây lan qua mạng độc lập mà không cần vật chủ hay hành động kích hoạt của người dùng.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_2",
    num: 2,
    stem: "Cho các phát biểu sau về biện pháp phòng ngừa và hạn chế lây nhiễm phần mềm độc hại:",
    statements: [
      {
        key: "a",
        text: "Bật chế độ xác thực hai yếu tố (2FA) là biện pháp hữu hiệu giúp tăng cường độ an toàn cho tài khoản cá nhân, phòng tránh nguy cơ bị tin tặc đánh cắp mật khẩu.",
        correct: true,
      },
      {
        key: "b",
        text: "Người dùng nên thường xuyên cập nhật hệ điều hành và phần mềm diệt virus lên phiên bản mới nhất để vá các lỗ hổng bảo mật.",
        correct: true,
      },
      {
        key: "c",
        text: "Cài đặt các bản phần mềm bẻ khóa (crack) tải từ các diễn đàn chia sẻ tự do là biện pháp an toàn và tiết kiệm chi phí cho người dùng.",
        correct: false,
      },
      {
        key: "d",
        text: "Tuyệt đối không nhấp vào các liên kết đáng ngờ hoặc mở các tệp đính kèm trong thư điện tử gửi từ người lạ.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_3",
    num: 3,
    stem: "Cho các nhận định sau về an toàn thông tin và bảo mật dữ liệu cá nhân:",
    statements: [
      {
        key: "a",
        text: "Mật khẩu mạnh nên có độ dài tối thiểu từ 8 ký tự trở lên, kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt.",
        correct: true,
      },
      {
        key: "b",
        text: "Sử dụng chung một mật khẩu đơn giản cho tất cả các tài khoản mạng xã hội và ngân hàng giúp quản lý tài khoản an toàn hơn.",
        correct: false,
      },
      {
        key: "c",
        text: "Không nên đăng nhập tài khoản cá nhân quan trọng trên các thiết bị máy tính công cộng hoặc mạng Wi-Fi không có mật khẩu bảo vệ.",
        correct: true,
      },
      {
        key: "d",
        text: "Phần mềm tống tiền (Ransomware) chiếm quyền điều khiển hoặc mã hóa dữ liệu của nạn nhân rồi yêu cầu trả tiền chuộc để giải mã.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_4",
    num: 4,
    stem: "Cho các phát biểu sau về việc khai thác các dịch vụ và tài nguyên học tập trên Internet:",
    statements: [
      {
        key: "a",
        text: "Công cụ Google Dịch hỗ trợ dịch văn bản trực tiếp bằng giọng nói thông qua biểu tượng hình micrô.",
        correct: true,
      },
      {
        key: "b",
        text: "Kho học liệu số igiaoduc.vn cung cấp các nguồn học liệu chuẩn hóa giúp học sinh có thể tự học mọi lúc, mọi nơi.",
        correct: true,
      },
      {
        key: "c",
        text: "Mọi thông tin tìm kiếm được trên Internet đều đã được kiểm duyệt chính xác tuyệt đối nên học sinh có thể sử dụng ngay mà không cần đối chiếu.",
        correct: false,
      },
      {
        key: "d",
        text: "Học sinh có thể sử dụng các từ khóa đặc trưng và bộ lọc tìm kiếm để nâng cao độ chính xác khi tra cứu thông tin trên Internet.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_5",
    num: 5,
    stem: "Cho các phát biểu sau về quyền tác giả và quyền sở hữu đối với sản phẩm số:",
    statements: [
      {
        key: "a",
        text: "Quyền nhân thân của tác giả đối với tác phẩm (như quyền đặt tên, quyền đứng tên tác giả) là quyền không thể chuyển giao hay bán cho người khác.",
        correct: true,
      },
      {
        key: "b",
        text: "Học sinh được phép tùy ý tải về, sao chép và phân phối các phần mềm thương mại có bản quyền đã bẻ khóa (crack) nếu việc này chỉ phục vụ cho việc tự học tập của bản thân.",
        correct: false,
      },
      {
        key: "c",
        text: "Quyền tài sản cho phép chủ sở hữu quyền tác giả khai thác thương mại, cho phép người khác làm tác phẩm phái sinh hoặc sao chép tác phẩm.",
        correct: true,
      },
      {
        key: "d",
        text: "Khi tác giả đã công bố tác phẩm số lên Internet thì tác phẩm đó đương nhiên mất quyền tác giả và trở thành tài sản công cộng miễn phí.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_6",
    num: 6,
    stem: "Cho các phát biểu sau về đạo đức, pháp luật và văn hóa ứng xử trên mạng:",
    statements: [
      {
        key: "a",
        text: "Khi trích dẫn một đoạn văn bản nghiên cứu từ Internet vào bài thuyết trình môn học, việc ghi rõ tác giả và đường dẫn xuất xứ nguồn gốc thể hiện việc tôn trọng bản quyền và văn hóa số.",
        correct: true,
      },
      {
        key: "b",
        text: "Tự ý chia sẻ hình ảnh riêng tư và bí mật đời tư của người khác lên mạng xã hội mà chưa có sự đồng ý là hành vi vi phạm pháp luật.",
        correct: true,
      },
      {
        key: "c",
        text: "Lan truyền các thông tin sai sự thật, xúc phạm danh dự nhân phẩm của người khác trên mạng chỉ là hành vi vui đùa và không phải chịu trách nhiệm pháp lý.",
        correct: false,
      },
      {
        key: "d",
        text: "Tôn trọng người khác, bảo vệ thông tin cá nhân và ứng xử văn minh, lịch sự là những quy tắc cơ bản trong văn hóa số.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_7",
    num: 7,
    stem: "Cho các nhận định sau về phần mềm nguồn mở và phần mềm thương mại:",
    statements: [
      {
        key: "a",
        text: "Phần mềm nguồn mở cho phép người dùng xem mã nguồn, sửa đổi và nâng cấp phần mềm theo nhu cầu cá nhân.",
        correct: true,
      },
      {
        key: "b",
        text: "Phần mềm nguồn mở luôn luôn là phần mềm miễn phí và không bao giờ đi kèm bất kỳ giấy phép sử dụng nào.",
        correct: false,
      },
      {
        key: "c",
        text: "Giấy phép công cộng GNU GPL yêu cầu nếu một phần mềm sử dụng mã nguồn mở của nó thì sản phẩm phát triển tiếp theo cũng phải mở mã nguồn.",
        correct: true,
      },
      {
        key: "d",
        text: "Việc bẻ khóa (crack) phần mềm thương mại để sử dụng giúp thúc đẩy sự phát triển bền vững của ngành công nghiệp phần mềm.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_8",
    num: 8,
    stem: "Cho các phát biểu sau về hai loại đồ họa cơ bản (đồ họa vectơ và đồ họa điểm ảnh - raster):",
    statements: [
      {
        key: "a",
        text: "Điểm khác biệt căn bản giữa đồ họa vectơ và đồ họa điểm ảnh là đồ họa vectơ có thể thu nhỏ hoặc phóng to tùy ý mà không làm suy giảm độ nét của hình ảnh.",
        correct: true,
      },
      {
        key: "b",
        text: "Ảnh chụp từ máy ảnh kỹ thuật số hoặc điện thoại thông minh là hình ảnh thuộc thể loại đồ họa vectơ.",
        correct: false,
      },
      {
        key: "c",
        text: "Đồ họa vectơ được tạo thành từ các đối tượng hình học cơ bản như điểm, đường thẳng, đường cong dựa trên các công thức toán học.",
        correct: true,
      },
      {
        key: "d",
        text: "Hình ảnh đồ họa điểm ảnh khi phóng to nhiều lần sẽ xuất hiện hiện tượng vỡ hạt và giảm độ sắc nét.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_9",
    num: 9,
    stem: "Cho các phát biểu sau về giao diện và thao tác quản lý đối tượng trong phần mềm Inkscape:",
    statements: [
      {
        key: "a",
        text: "Trong Inkscape, một đối tượng sau khi đã vẽ xong thì vị trí lớp hiển thị (Z-order) của nó là cố định vĩnh viễn và người vẽ không thể nâng lên hay hạ xuống tầng lớp khác.",
        correct: false,
      },
      {
        key: "b",
        text: "Lệnh Lower to bottom trong bảng chọn Object dùng để đưa một đối tượng đồ họa đang chọn xuống lớp vẽ dưới cùng.",
        correct: true,
      },
      {
        key: "c",
        text: "Khi nháy chuột lần thứ hai vào đối tượng đang chọn bằng công cụ Select, các mũi tên quanh đối tượng chuyển sang chế độ xoay và nghiêng.",
        correct: true,
      },
      {
        key: "d",
        text: "Thanh điều khiển thuộc tính (Tool Controls bar) giữ nguyên các nút chức năng cố định mà không thay đổi theo từng công cụ được chọn.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_10",
    num: 10,
    stem: "Cho các nhận định sau về kĩ thuật vẽ hình cơ bản và thiết lập màu vẽ trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Khi vẽ hình chữ nhật bằng công cụ Rectangle tool, nếu người dùng kéo điểm điều khiển hình tròn ở góc hình thì cả bốn góc của hình chữ nhật sẽ được bo tròn lại.",
        correct: true,
      },
      {
        key: "b",
        text: "Trong bảng Fill and Stroke của Inkscape, người vẽ chỉ có thể chọn tô màu đơn sắc (Flat color) chứ không hỗ trợ tính năng tô dải màu chuyển tiếp (Gradient).",
        correct: false,
      },
      {
        key: "c",
        text: "Biểu tượng dấu X đỏ (No paint) tại thẻ Fill trong hộp thoại Fill and Stroke có tác dụng loại bỏ màu tô bên trong của đối tượng.",
        correct: true,
      },
      {
        key: "d",
        text: "Để thiết lập màu viền (Stroke) cho đối tượng thông qua bảng màu bên dưới màn hình, người dùng nhấn giữ phím Shift và nhấp chuột trái vào ô màu cần chọn.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_11",
    num: 11,
    stem: "Cho các phát biểu sau về các phép ghép đối tượng hình học (Path operations) trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Khi áp dụng phép trừ (Difference) cho hai đối tượng hình vẽ, hình nằm ở lớp trên sẽ trừ đi phần diện tích bị che khuất của hình nằm ở lớp dưới và hình lớp dưới biến mất.",
        correct: false,
      },
      {
        key: "b",
        text: "Phép hợp (Union) gộp chung diện tích của hai hình vẽ thành một đối tượng duy nhất mang màu sắc của hình nằm ở lớp dưới.",
        correct: true,
      },
      {
        key: "c",
        text: "Phép giao (Intersection) chỉ giữ lại phần diện tích chung của các hình đang chọn và loại bỏ tất cả các phần nằm ngoài.",
        correct: true,
      },
      {
        key: "d",
        text: "Phép loại trừ (Exclusion) giữ lại phần diện tích chung giao nhau và xóa bỏ tất cả các phần diện tích riêng của hai hình.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_12",
    num: 12,
    stem: "Cho các nhận định sau về tính năng tô màu chuyển tiếp (Gradient) trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Linear gradient là kiểu tô dải màu chuyển tiếp liên tục giữa hai hay nhiều màu dọc theo một đường thẳng.",
        correct: true,
      },
      {
        key: "b",
        text: "Radial gradient là kiểu tô dải màu lan tỏa đối xứng hình tròn từ tâm điểm ra phía ngoài.",
        correct: true,
      },
      {
        key: "c",
        text: "Người dùng có thể thêm các điểm dừng màu (stops) trên đoạn gradient để pha trộn nhiều màu sắc khác nhau.",
        correct: true,
      },
      {
        key: "d",
        text: "Một đối tượng trong Inkscape chỉ có thể tô màu Gradient cho phần ruột (Fill) chứ không thể áp dụng cho đường viền (Stroke).",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_13",
    num: 13,
    stem: "Cho các phát biểu sau về việc chỉnh sửa đối tượng đường (Path) trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Muốn chuyển một hình khối cơ bản (hình chữ nhật, elip) thành đối tượng đường tự do, em chọn lệnh Path -> Object to Path.",
        correct: true,
      },
      {
        key: "b",
        text: "Công cụ Node tool (phím tắt F2) chuyên dùng để tinh chỉnh vị trí các điểm nút và các tay cầm tiếp tuyến của đường nét.",
        correct: true,
      },
      {
        key: "c",
        text: "Các tiếp tuyến điều khiển có chốt tròn tại điểm nút dùng để điều chỉnh hướng uốn và độ cong của đoạn nét nối liền với nút.",
        correct: true,
      },
      {
        key: "d",
        text: "Sau khi chuyển hình khối thành đường nét tự do bằng Object to Path, người dùng vẫn có thể dùng công cụ hình chữ nhật ban đầu để bo góc lại.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_14",
    num: 14,
    stem: "Cho các nhận định sau về thao tác xử lý văn bản (Text) kết hợp với đường cong trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "Khi một dòng chữ đã được đặt uốn lượn theo một đường cong bằng lệnh Put on Path, nếu ta thực hiện lệnh Remove from Path thì dòng chữ sẽ trở lại hình dạng nằm ngang ban đầu.",
        correct: true,
      },
      {
        key: "b",
        text: "Để đưa văn bản uốn lượn theo đường cong, ta chọn đồng thời đối tượng văn bản và đường dẫn rồi chọn lệnh Text -> Put on Path.",
        correct: true,
      },
      {
        key: "c",
        text: "Sau khi uốn chữ theo đường dẫn, nếu ta xóa đường dẫn thì dòng chữ uốn cong vẫn giữ nguyên hình dạng uốn lượn ban đầu.",
        correct: false,
      },
      {
        key: "d",
        text: "Lệnh Path -> Object to Path có thể áp dụng cho đối tượng văn bản để chuyển từng ký tự thành các hình vẽ đường nét riêng biệt.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_15",
    num: 15,
    stem: "Cho các nhận định sau về hoàn thiện bản vẽ và xuất tệp đồ họa trong Inkscape:",
    statements: [
      {
        key: "a",
        text: "File từ chương trình Inkscape có phần mở rộng .svg.",
        correct: true,
      },
      {
        key: "b",
        text: "Phím tắt Ctrl + G dùng để nhóm (Group) nhiều đối tượng đồ họa đang chọn thành một khối thống nhất.",
        correct: true,
      },
      {
        key: "c",
        text: "Bảng điều khiển Align and Distribute hỗ trợ căn chỉnh các đối tượng thẳng hàng mép, căn giữa hoặc giãn cách đều nhau.",
        correct: true,
      },
      {
        key: "d",
        text: "Khi xuất bản vẽ ra định dạng ảnh PNG, tệp ảnh thu được sẽ là đồ họa vectơ có thể phóng to vô hạn mà không bị nhòe hình.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_16",
    num: 16,
    stem: "Cho các nhận định sau về ngôn ngữ lập trình bậc cao và đặc điểm của Python:",
    statements: [
      {
        key: "a",
        text: "Các ngôn ngữ lập trình bậc cao phụ thuộc chặt chẽ vào cấu trúc phần cứng của máy vi tính, do đó chương trình viết cho máy tính này không thể chạy được trên máy tính khác.",
        correct: false,
      },
      {
        key: "b",
        text: "Chế độ soạn thảo (Script mode) trong Python IDLE cho phép người lập trình lưu toàn bộ các dòng lệnh vào tệp có đuôi .py để chỉnh sửa và chạy lại nhiều lần.",
        correct: true,
      },
      {
        key: "c",
        text: "Tất cả các câu lệnh trong chương trình Python đều bắt buộc phải kết thúc bằng dấu chấm phẩy (;) thì trình thông dịch mới có thể nhận diện và thực thi được.",
        correct: false,
      },
      {
        key: "d",
        text: "Chế độ tương tác (Interactive mode) với dấu nhắc lệnh >>> rất phù hợp để kiểm tra nhanh kết quả tính toán của biểu thức toán học.",
        correct: true,
      },
    ],
  },
  {
    id: "hk1_tf_17",
    num: 17,
    stem: "Cho các phát biểu sau về quy tắc viết chương trình và ghi chú trong Python:",
    statements: [
      {
        key: "a",
        text: "Trong Python, kí hiệu dấu thăng (#) ở đầu dòng hoặc sau câu lệnh được dùng để viết một dòng chú thích (ghi chú).",
        correct: true,
      },
      {
        key: "b",
        text: "Chương trình dịch của Python sẽ bỏ qua các dòng chú thích và không thực thi chúng khi chạy chương trình.",
        correct: true,
      },
      {
        key: "c",
        text: "Python sử dụng thụt đầu dòng (indentation) bằng khoảng trắng hoặc phím Tab để phân định các khối lệnh thay vì dùng cặp dấu ngoặc nhọn { }.",
        correct: true,
      },
      {
        key: "d",
        text: "Một chương trình Python bắt buộc phải có hàm main() thì hệ điều hành mới có thể khởi chạy được.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_18",
    num: 18,
    stem: "Cho các phát biểu sau về quy tắc đặt tên biến (định danh) trong Python:",
    statements: [
      {
        key: "a",
        text: "Trong Python, tên biến Tong_Diem và tong_diem được coi là một biến duy nhất vì ngôn ngữ này hoàn toàn không phân biệt chữ hoa và chữ thường.",
        correct: false,
      },
      {
        key: "b",
        text: "Tên biến trong Python có thể bắt đầu bằng chữ cái hoặc dấu gạch dưới _, nhưng tuyệt đối không được bắt đầu bằng một chữ số.",
        correct: true,
      },
      {
        key: "c",
        text: "Tên biến không được trùng với các từ khóa đã được bảo lưu sẵn trong ngôn ngữ Python (như if, else, for, while).",
        correct: true,
      },
      {
        key: "d",
        text: "Tên biến trong Python được phép chứa các khoảng trắng và các ký tự đặc biệt như @, #, $, % để phân tách các từ.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_19",
    num: 19,
    stem: "Cho các phát biểu sau về các toán tử số học và thứ tự ưu tiên trong Python:",
    statements: [
      {
        key: "a",
        text: "Biểu thức số học trong Python tuân theo quy tắc: các phép toán lũy thừa (**), nhân, chia (*, /, //, %) luôn được ưu tiên tính toán trước các phép cộng và trừ (+, -).",
        correct: true,
      },
      {
        key: "b",
        text: "Trong Python, phép toán 19 // 5 trả về kết quả là 3 (phần nguyên) và 19 % 5 trả về kết quả là 4 (phần dư).",
        correct: true,
      },
      {
        key: "c",
        text: "Phép chia toán học thông thường (toán tử /) trong Python luôn trả về kết quả có kiểu dữ liệu là số thực (float), ví dụ 10 / 2 cho kết quả 5.0.",
        correct: true,
      },
      {
        key: "d",
        text: "Toán tử lũy thừa trong Python được biểu diễn bằng ký hiệu dấu mũ (^), ví dụ 2^3 tương đương 2 mũ 3.",
        correct: false,
      },
    ],
  },
  {
    id: "hk1_tf_20",
    num: 20,
    stem: "Cho các nhận định sau về câu lệnh gán và thao tác với dữ liệu trong Python:",
    statements: [
      {
        key: "a",
        text: "Khi thực hiện liên tiếp hai lệnh a = 5 và a = a + 3, giá trị lưu trữ cuối cùng trong biến a sẽ là 8.",
        correct: true,
      },
      {
        key: "b",
        text: 'Biểu thức print("Hoc" + "Tin" * 2) sẽ xuất ra màn hình kết quả là chuỗi HocTinTin.',
        correct: true,
      },
      {
        key: "c",
        text: "Lệnh gán trong Python sử dụng dấu bằng (=), trong đó vế trái luôn là một biến và vế phải là một biểu thức có giá trị.",
        correct: true,
      },
      {
        key: "d",
        text: 'Trong Python, ta có thể trực tiếp cộng một số nguyên với một xâu kí tự mà không cần chuyển đổi dữ liệu, ví dụ: "Tuoi " + 16.',
        correct: false,
      },
    ],
  },
];
