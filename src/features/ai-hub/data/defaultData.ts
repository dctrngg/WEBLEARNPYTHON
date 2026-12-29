import type { PlaybookItem, PromptItem, StudyDeck, SubjectOutline, ToolItem } from '../types';

export const DEFAULT_TOOLS: ToolItem[] = [
  {
    id: 'notebooklm',
    name: 'Google NotebookLM',
    category: 'notebooklm',
    tagline: 'Trợ lý học tập bám sát chính xác tài liệu PDF / slide của bạn',
    description:
      'Tải lên SGK PDF, slide bài giảng, đề cương trường hoặc link YouTube để hỏi đáp, tóm tắt, tạo đề cương và nghe Audio Overview ôn bài. Mọi câu trả lời đều kèm trích dẫn nguồn nên hạn chế tối đa ảo giác AI.',
    url: 'https://notebooklm.google.com',
    free_tier_note: 'Miễn phí với tài khoản Google',
    best_for: ['Phân tích PDF dài', 'Tạo đề cương bám sát nguồn', 'Audio ôn bài', 'Trích dẫn chính xác'],
    featured: true,
    order: 1,
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'assistant',
    tagline: 'Trợ lý AI đa năng: giải bài theo từng bước, tạo ảnh & phân tích ảnh chụp đề',
    description:
      'Mạnh về giải thích kiến thức THPT theo phương pháp từng bước, chụp ảnh bài tập để hỏi cách làm, soạn dàn ý bài văn, luyện nói tiếng Anh và tạo hình ảnh minh họa cho bài thuyết trình.',
    url: 'https://gemini.google.com',
    free_tier_note: 'Miễn phí bản tiêu chuẩn (tài khoản Google)',
    best_for: ['Giải thích dễ hiểu', 'Hỏi đáp từ ảnh chụp đề', 'Soạn câu hỏi trắc nghiệm', 'Tạo ảnh minh họa'],
    featured: true,
    order: 2,
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    category: 'assistant',
    tagline: 'Gia sư phản biện, luyện viết & tạo đề ôn tập cực linh hoạt',
    description:
      'Phù hợp để luyện tư duy phản biện, sửa lỗi ngữ pháp tiếng Anh, gợi ý dàn ý nghị luận xã hội, chuyển đổi kiến thức thành câu hỏi Flashcard/Quiz và đọc phân tích file tài liệu ngắn.',
    url: 'https://chatgpt.com',
    free_tier_note: 'Miễn phí giới hạn lượt tải file & tạo ảnh/ngày',
    best_for: ['Gia sư 1-1', 'Sửa bài viết Văn/Anh', 'Sinh đề trắc nghiệm', 'Lập kế hoạch ôn thi'],
    featured: true,
    order: 3,
  },
  {
    id: 'chatpdf',
    name: 'ChatPDF',
    category: 'pdf',
    tagline: 'Đọc nhanh & hỏi đáp trực tiếp trên 1 file PDF bài giảng',
    description:
      'Kéo thả file PDF chuyên đề hoặc bài đọc tiếng Anh vào là có ngay khung chat bên cạnh trang tài liệu. Rất tiện khi chỉ cần đọc nhanh một tài liệu lẻ hoặc tìm nhanh vị trí định nghĩa trong PDF.',
    url: 'https://www.chatpdf.com',
    free_tier_note: 'Miễn phí 2 file PDF / ngày (dưới 120 trang)',
    best_for: ['Đọc nhanh 1 file PDF', 'Dịch & giải thích bài đọc', 'Tìm ý chính từng trang'],
    featured: true,
    order: 4,
  },
  {
    id: 'canva-ai',
    name: 'Canva AI (Magic Media)',
    category: 'image',
    tagline: 'Tạo hình minh họa & thiết kế slide thuyết trình nhóm cực nhanh',
    description:
      'Kết hợp giữa tạo ảnh AI, xóa phông và kho mẫu slide/infographic khổng lồ cho học sinh THPT. Rất phù hợp làm poster tuyên truyền, bìa đề cương nhóm và slide thuyết trình Lịch sử / Địa lí / Ngữ văn.',
    url: 'https://www.canva.com',
    free_tier_note: 'Miễn phí cơ bản (tốt hơn nếu có Canva Education)',
    best_for: ['Tạo ảnh minh họa', 'Thiết kế slide nhóm', 'Infographic ôn tập', 'Poster môn học'],
    featured: true,
    order: 5,
  },
  {
    id: 'bing-image',
    name: 'Bing Image Creator',
    category: 'image',
    tagline: 'Tạo ảnh minh họa chất lượng cao miễn phí với tài khoản Microsoft',
    description:
      'Chuyển mô tả văn bản thành hình ảnh sắc nét cho slide, truyện tranh lịch sử hoặc minh họa khái niệm trừu tượng (Sinh học, Địa lí, Văn học). Mẹo: viết prompt tiếng Anh ngắn gọn để ảnh chuẩn nhất.',
    url: 'https://www.bing.com/images/create',
    free_tier_note: 'Miễn phí hàng ngày (tài khoản Microsoft)',
    best_for: ['Vẽ minh họa bài học', 'Ảnh bìa báo tường/slide', 'Minh họa khái niệm trừu tượng'],
    featured: false,
    order: 6,
  },
  {
    id: 'napkin-ai',
    name: 'Napkin AI',
    category: 'outline',
    tagline: 'Biến ghi chú văn bản thành sơ đồ tư duy & biểu đồ đẹp trong 1 chạm',
    description:
      'Dán đoạn đề cương hoặc bản tóm tắt từ NotebookLM vào Napkin AI, công cụ sẽ tự gợi ý sơ đồ khối, timeline lịch sử, flowchart Tin học cực trực quan để chèn thẳng vào slide hoặc vở ôn tập.',
    url: 'https://www.napkin.ai',
    free_tier_note: 'Miễn phí gói Starter hàng tháng',
    best_for: ['Sơ đồ tư duy nhanh', 'Timeline Lịch sử', 'Minh họa quy trình'],
    featured: false,
    order: 7,
  },
  {
    id: 'gamma',
    name: 'Gamma App',
    category: 'outline',
    tagline: 'Tạo bản nháp slide thuyết trình chuyên nghiệp từ đề cương có sẵn',
    description:
      'Khi đã có dàn ý chuẩn từ NotebookLM/Gemini, dán vào Gamma để dựng nhanh bộ slide sạch đẹp, rồi chỉnh sửa số liệu và bổ sung hình ảnh tự tạo cho thật chính xác.',
    url: 'https://gamma.app',
    free_tier_note: 'Miễn phí 400 credits khi tạo tài khoản',
    best_for: ['Dựng slide từ đề cương', 'Trình bày báo cáo nhóm', 'Bố cục hiện đại'],
    featured: false,
    order: 8,
  },
  {
    id: 'perplexity',
    name: 'Perplexity AI',
    category: 'pdf',
    tagline: 'Tìm kiếm & kiểm chứng thông tin học thuật có gắn link nguồn gốc',
    description:
      'Công cụ lý tưởng để Fact-check số liệu Địa lí, mốc sự kiện Lịch sử hoặc tìm nguồn đọc thêm uy tín khi làm dự án nghiên cứu khoa học kỹ thuật THPT.',
    url: 'https://www.perplexity.ai',
    free_tier_note: 'Miễn phí tìm kiếm cơ bản không giới hạn',
    best_for: ['Kiểm chứng số liệu', 'Tìm nguồn tài liệu uy tín', 'Tra cứu nhanh'],
    featured: false,
    order: 9,
  },
];

export const DEFAULT_PROMPTS: PromptItem[] = [
  // === NOTEBOOKLM ===
  {
    id: 'nlm-study-guide',
    title: 'Soạn đề cương ôn tập trọng tâm từ nguồn PDF',
    tool_id: 'notebooklm',
    category: 'notebooklm',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Dựa HOÀN TOÀN trên các tài liệu tôi đã tải lên về môn {{mon_hoc}} lớp {{lop}} (chủ đề: "{{chu_de}}"), hãy soạn một đề cương ôn tập phục vụ mục tiêu {{muc_tieu}} gồm 4 phần:
1. Sơ đồ ý chính (tối đa 5–7 mục lớn, mỗi mục 2–3 gạch đầu dòng súc tích).
2. Danh sách định nghĩa / công thức / mốc sự kiện bắt buộc phải nhớ (kèm trích dẫn số trang hoặc mục nguồn).
3. Những điểm dễ nhầm lẫn hoặc hay bị hỏi bẫy trong đề thi.
4. 5 câu hỏi tự kiểm tra mức độ hiểu bản chất (đặt đáp án ở cuối cùng).

Nếu thông tin nào không có trong tài liệu, hãy ghi rõ "Không có trong nguồn".`,
    var_hints: 'chu_de: VD: Hàm số lượng giác; muc_tieu: VD: Ôn thi giữa kỳ',
    tips: 'Tải lên đồng thời SGK PDF + đề cương trường để NotebookLM tổng hợp sát đề thi thật nhất.',
    featured: true,
  },
  {
    id: 'nlm-feynman-tutor',
    title: 'Giải thích bài khó theo phong cách dễ hiểu (Feynman)',
    tool_id: 'notebooklm',
    category: 'notebooklm',
    subjects: ['Toán', 'Vật lí', 'Hóa học', 'Sinh học', 'Tin học'],
    grades: ['10', '11', '12'],
    template: `Dựa trên tài liệu môn {{mon_hoc}} lớp {{lop}} đã tải lên, hãy giải thích phần "{{chu_de}}" như thể đang giảng cho một học sinh mới học lần đầu:
- Mở đầu bằng 1 ví dụ đời sống gần gũi.
- Trình bày bản chất khái niệm bằng ngôn ngữ đơn giản, tránh lạm dụng thuật ngữ khó mà chưa giải thích.
- Chỉ ra mối liên hệ giữa phần này với kiến thức bài trước trong tài liệu.
- Kết thúc bằng 1 câu hỏi nhanh để kiểm tra xem tôi đã thực sự hiểu chưa.`,
    var_hints: 'chu_de: VD: Định luật bảo toàn cơ năng, Con trỏ trong lập trình',
    tips: 'Sau khi AI hỏi lại, hãy tự trả lời bằng lời của mình để AI sửa chỗ còn hiểu sai.',
    featured: true,
  },
  {
    id: 'nlm-audio-prompt',
    title: 'Tạo kịch bản Audio Overview tiếng Việt dễ ôn trước giờ ngủ',
    tool_id: 'notebooklm',
    category: 'notebooklm',
    subjects: ['Lịch sử', 'Địa lí', 'Ngữ văn', 'Sinh học', 'GDKT&PL'],
    grades: ['10', '11', '12'],
    template: `Hãy tạo bản hướng dẫn cho Audio Overview (bằng tiếng Việt) tập trung vào chủ đề "{{chu_de}}" môn {{mon_hoc}} lớp {{lop}}.
Yêu cầu:
- Trình bày như cuộc trò chuyện sinh động giữa 2 người bạn học cùng lớp đang ôn thi {{muc_tieu}}.
- Nhấn mạnh nguyên nhân – diễn biến – ý nghĩa (hoặc mối quan hệ nhân quả) thay vì đọc thuộc lòng.
- Nhắc lại 3 ý "từ khóa vàng" ở cuối cuộc trò chuyện để dễ ghi nhớ.`,
    var_hints: 'chu_de: VD: Cách mạng tháng Tám năm 1945; muc_tieu: VD: Kiểm tra 15 phút',
    tips: 'Dán nội dung này vào mục "Customize" trước khi bấm tạo Audio Overview trong NotebookLM.',
    featured: false,
  },
  {
    id: 'nlm-compare-table',
    title: 'Lập bảng so sánh 2 khái niệm dễ nhầm lẫn',
    tool_id: 'notebooklm',
    category: 'notebooklm',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Từ tài liệu {{mon_hoc}} lớp {{lop}} đã tải lên, hãy lập bảng so sánh chi tiết hai nội dung: "{{chu_de}}" gồm các tiêu chí:
- Khái niệm / Bản chất
- Đặc điểm nhận biết
- Công thức / Ví dụ tiêu biểu
- Lỗi sai học sinh hay mắc khi làm bài phân biệt
Sau bảng, hãy tóm tắt 1 mẹo nhớ nhanh để không bao giờ nhầm hai phần này.`,
    var_hints: 'chu_de: VD: Nguyên phân và Giảm phân / Hoán vị và Chỉnh hợp',
    tips: 'Rất hữu ích cho Sinh học, Hóa học, Vật lí, Lịch sử và Ngữ pháp tiếng Anh.',
    featured: false,
  },
  {
    id: 'nlm-glossary-extract',
    title: 'Trích xuất từ khóa & thuật ngữ cốt lõi kèm ví dụ',
    tool_id: 'notebooklm',
    category: 'notebooklm',
    subjects: ['Tiếng Anh', 'Sinh học', 'Địa lí', 'Tin học', 'GDKT&PL'],
    grades: ['10', '11', '12'],
    template: `Hãy quét toàn bộ tài liệu về "{{chu_de}}" môn {{mon_hoc}} lớp {{lop}} và trích xuất tối đa 15 thuật ngữ/từ khóa quan trọng nhất thành bảng 4 cột:
| Thuật ngữ | Định nghĩa ngắn (dưới 20 từ) | Ví dụ thực tế | Trích dẫn nguồn |
Ưu tiên các khái niệm xuất hiện lặp lại nhiều lần hoặc được nhấn mạnh.`,
    var_hints: 'chu_de: VD: Hệ sinh thái, Cấu trúc mạng máy tính',
    tips: 'Bạn có thể copy bảng này sang tab Luyện tập để biến thành thẻ Flashcard ôn nhanh.',
    featured: false,
  },

  // === PHÂN TÍCH FILE PDF ===
  {
    id: 'pdf-executive-summary',
    title: 'Tóm tắt file PDF dài thành bản ghi nhớ 1 trang',
    tool_id: 'chatpdf',
    category: 'pdf',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Hãy tóm tắt file PDF môn {{mon_hoc}} lớp {{lop}} (chủ đề: "{{chu_de}}") thành một bản ghi nhớ ngắn gọn vừa đủ 1 trang A4:
1. Mục tiêu chính của tài liệu (3 câu).
2. 5–7 luận điểm / kiến thức quan trọng nhất, ghi kèm số trang tương ứng.
3. Mọi công thức, số liệu thống kê hoặc mốc thời gian quan trọng có trong file.
4. 3 câu hỏi mở để tôi tự nghiên cứu thêm sau khi đọc xong.`,
    var_hints: 'chu_de: VD: Chuyên đề Biến đổi khí hậu toàn cầu',
    tips: 'Luôn kiểm tra lại số liệu và công thức bằng cách đối chiếu đúng số trang AI trích dẫn.',
    featured: true,
  },
  {
    id: 'pdf-english-reading',
    title: 'Phân tích bài đọc Tiếng Anh dài (PDF / ảnh đề)',
    tool_id: 'chatpdf',
    category: 'pdf',
    subjects: ['Tiếng Anh'],
    grades: ['10', '11', '12'],
    template: `Hãy phân tích bài đọc Tiếng Anh trong file PDF này cho học sinh lớp {{lop}} (mục tiêu: {{muc_tieu}}):
1. Tóm tắt ý chính của từng đoạn văn (mỗi đoạn 1 câu tiếng Việt).
2. Lọc ra 10–12 từ vựng học thuật (B1–B2) quan trọng trong bài: Từ vựng | Từ loại | Nghĩa sát ngữ cảnh | Câu ví dụ mới.
3. Chỉ ra 3 câu cấu trúc ngữ pháp khó (mệnh đề quan hệ, đảo ngữ, câu bị động...) và phân tích cách dịch.
4. Giải thích lý do đáp án đúng nếu trong file có sẵn câu hỏi đọc hiểu.`,
    var_hints: 'muc_tieu: VD: Ôn thi Tốt nghiệp THPT / Luyện đọc hiểu',
    tips: 'Học từ vựng theo ngữ cảnh bài đọc giúp nhớ lâu hơn học danh sách rời rạc.',
    featured: false,
  },
  {
    id: 'pdf-math-solution-guide',
    title: 'Phân tích đề bài & bóc tách dạng toán từ file PDF',
    tool_id: 'gemini',
    category: 'pdf',
    subjects: ['Toán', 'Vật lí', 'Hóa học'],
    grades: ['10', '11', '12'],
    template: `Dựa trên file PDF chuyên đề {{mon_hoc}} lớp {{lop}} về "{{chu_de}}", hãy phân loại các bài tập có trong tài liệu thành từng DẠNG BÀI:
Với mỗi dạng, trình bày:
- Dấu hiệu nhận biết nhanh khi đọc đề.
- Phương pháp giải chuẩn (từng bước 1, 2, 3).
- 1 ví dụ điển hình trích từ file (giải chi tiết, ghi rõ công thức áp dụng).
- Bẫy tính toán hoặc điều kiện xác định thường bị quên.`,
    var_hints: 'chu_de: VD: Ứng dụng đạo hàm, Phản ứng oxi hóa - khử',
    tips: 'Nếu file có nhiều hình vẽ đồ thị/mạch điện, nên chụp riêng câu hỏi đó gửi cho Gemini để đọc chính xác hơn.',
    featured: false,
  },
  {
    id: 'pdf-literature-analysis',
    title: 'Phân tích tài liệu / bài nghị luận Ngữ văn từ PDF',
    tool_id: 'notebooklm',
    category: 'pdf',
    subjects: ['Ngữ văn'],
    grades: ['10', '11', '12'],
    template: `Từ tài liệu PDF về tác phẩm/chủ đề "{{chu_de}}" môn Ngữ văn lớp {{lop}}, hãy giúp tôi lập bảng phân tích phục vụ mục tiêu {{muc_tieu}}:
1. Hoàn cảnh sáng tác & thông điệp trung tâm (có trích dẫn dẫn chứng cụ thể trong nguồn).
2. Các luận điểm nghệ thuật / hình tượng nhân vật nổi bật.
3. 5 dẫn chứng đắt giá (câu thơ, chi tiết, nhận định phê bình) dễ đưa vào bài nghị luận.
4. Gợi ý cách mở bài và kết bài ấn tượng, KHÔNG viết hộ cả bài văn.`,
    var_hints: 'chu_de: VD: Tây Tiến, Truyện ngắn hiện đại Việt Nam',
    tips: 'Dùng AI để hệ thống ý và dẫn chứng, sau đó tự diễn đạt bằng văn phong riêng của bạn.',
    featured: false,
  },
  {
    id: 'pdf-fact-check',
    title: 'Kiểm chứng số liệu & đối chiếu thông tin với nguồn uy tín',
    tool_id: 'perplexity',
    category: 'pdf',
    subjects: ['Lịch sử', 'Địa lí', 'GDKT&PL', 'Sinh học'],
    grades: ['10', '11', '12'],
    template: `Hãy giúp tôi kiểm chứng (fact-check) tính chính xác của các thông tin/số liệu sau liên quan đến môn {{mon_hoc}} lớp {{lop}} (chủ đề: "{{chu_de}}"):

{{noi_dung}}

Yêu cầu:
- Đánh giá từng ý: [Đúng] / [Cần kiểm tra lại] / [Sai hoặc lỗi thời].
- Cung cấp link nguồn chính thống (SGK mới, cơ quan nhà nước, báo cáo quốc tế) để tôi đối chiếu.`,
    var_hints: 'noi_dung: Dán 2-5 câu hoặc số liệu AI khác vừa tạo ra để kiểm chứng',
    tips: 'Bắt buộc chạy bước này trước khi đưa số liệu Địa lí / Lịch sử vào bài thuyết trình.',
    featured: false,
  },

  // === SOẠN ĐỀ CƯƠNG ÔN TẬP ===
  {
    id: 'outline-chapter-checklist',
    title: 'Lập đề cương ôn tập dạng checklist để tick tiến độ',
    tool_id: 'gemini',
    category: 'outline',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Hãy lập danh sách đề cương ôn tập môn {{mon_hoc}} lớp {{lop}} cho chủ đề "{{chu_de}}" hướng tới mục tiêu {{muc_tieu}} trong thời gian {{thoi_gian}}.

Chỉ trả về danh sách các đầu việc cụ thể dạng gạch đầu dòng ngắn gọn (mỗi dòng bắt đầu bằng "- " và ghi rõ hành động, VD: "- Ôn lại định nghĩa và 3 tính chất cơ bản của...").
Sắp xếp từ kiến thức nền tảng đến luyện đề tổng hợp.`,
    var_hints: 'thoi_gian: VD: 3 ngày trước kỳ thi; chu_de: VD: Chương 2 Đại số',
    tips: 'Sau khi AI tạo xong, bấm Copy rồi dán thẳng vào mục "Dán nhanh đề cương từ AI" ở trang Góc tập trung!',
    featured: true,
  },
  {
    id: 'outline-study-schedule',
    title: 'Lập thời khóa biểu ôn thi cá nhân không bị quá tải',
    tool_id: 'chatgpt',
    category: 'outline',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Tôi là học sinh lớp {{lop}}, cần lập kế hoạch ôn tập môn {{mon_hoc}} (chủ đề: "{{chu_de}}") trong khoảng thời gian {{thoi_gian}} để đạt mục tiêu {{muc_tieu}}.
Các phần tôi đang yếu hoặc hay làm sai:
{{noi_dung}}

Hãy thiết kế lịch học chia theo từng phiên Pomodoro (25 phút học / 5 phút nghỉ), xen kẽ giữa đọc hiểu lý thuyết và tự làm bài tập/luyện Flashcard. Trình bày dưới dạng bảng gọn gàng.`,
    var_hints: 'noi_dung: VD: Yếu phần hình không gian và giải phương trình lượng giác',
    tips: 'Lên lịch vừa sức sẽ dễ duy trì hơn là nhồi 4–5 tiếng liên tục.',
    featured: false,
  },
  {
    id: 'outline-slide-structure',
    title: 'Soạn dàn ý slide thuyết trình nhóm chuẩn 7–10 trang',
    tool_id: 'gamma',
    category: 'outline',
    subjects: ['Lịch sử', 'Địa lí', 'Ngữ văn', 'Sinh học', 'GDKT&PL', 'Tin học'],
    grades: ['10', '11', '12'],
    template: `Hãy lập dàn ý slide thuyết trình môn {{mon_hoc}} lớp {{lop}} về chủ đề "{{chu_de}}", thời lượng trình bày {{thoi_gian}}, đối tượng nghe là {{doi_tuong}}.
Với MỖI slide (tổng 8–10 slide), ghi rõ:
- Tiêu đề slide (dưới 8 từ, thu hút).
- Tối đa 3–4 gạch đầu dòng ngắn gọn (không viết cả đoạn văn dài lên slide).
- Gợi ý hình ảnh / sơ đồ minh họa phù hợp.
- 1–2 câu ghi chú lời dẫn cho người thuyết trình.`,
    var_hints: 'thoi_gian: VD: 7 phút; doi_tuong: VD: Các bạn cùng lớp',
    tips: 'Sau khi có dàn ý này, bạn có thể tạo ảnh ở Canva/Bing Image Creator hoặc dán vào Gamma/Napkin AI.',
    featured: false,
  },
  {
    id: 'outline-mindmap-napkin',
    title: 'Chuyển kiến thức rời rạc thành cấu trúc sơ đồ tư duy',
    tool_id: 'napkin-ai',
    category: 'outline',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Hãy tổ chức lại toàn bộ kiến thức về "{{chu_de}}" môn {{mon_hoc}} lớp {{lop}} thành cấu trúc cây phân cấp (tối đa 3 tầng: Chủ đề trung tâm → Nhánh chính → Ý phụ ngắn gọn dưới 8 từ/ý) để tôi vẽ sơ đồ tư duy hoặc dán vào Napkin AI.

Nội dung tham khảo (nếu có):
{{noi_dung}}`,
    var_hints: 'noi_dung: Có thể để trống nếu là bài học SGK phổ biến, hoặc dán ghi chú của bạn',
    tips: 'Dán kết quả đầu ra vào Napkin AI để tự động sinh hình sơ đồ đẹp chèn vào vở ôn hoặc slide.',
    featured: false,
  },
  {
    id: 'outline-essay-skeleton',
    title: 'Gợi ý dàn ý Nghị luận xã hội / Văn học có phản biện',
    tool_id: 'chatgpt',
    category: 'outline',
    subjects: ['Ngữ văn', 'GDKT&PL'],
    grades: ['10', '11', '12'],
    template: `Đóng vai giáo viên Ngữ văn lớp {{lop}}. Hãy gợi ý 2 hướng lập dàn ý KHÁC NHAU cho đề bài: "{{chu_de}}" (mục tiêu: {{muc_tieu}}).
Mỗi hướng gồm: Mở bài (ý tưởng dẫn dắt) – Thân bài (luận điểm chính + gợi ý dẫn chứng thực tế + ý phản biện/mở rộng) – Kết bài.
QUAN TRỌNG: Không viết thành bài văn hoàn chỉnh. Chỉ lập dàn ý và đặt 2 câu hỏi để tôi tự suy nghĩ góc nhìn cá nhân.`,
    var_hints: 'chu_de: VD: Vai trò của tư duy phản biện trong thời đại AI',
    tips: 'Hãy tự chọn ý hay nhất và viết bằng trải nghiệm thật để bài văn có chiều sâu.',
    featured: false,
  },

  // === TẠO HÌNH ẢNH MINH HỌA ===
  {
    id: 'img-concept-illustration',
    title: 'Tạo prompt vẽ ảnh minh họa khái niệm học tập (chuẩn slide)',
    tool_id: 'canva-ai',
    category: 'image',
    subjects: ['Sinh học', 'Địa lí', 'Vật lí', 'Hóa học', 'Tin học'],
    grades: ['10', '11', '12'],
    template: `Hãy viết cho tôi 3 prompt tạo hình ảnh bằng tiếng Anh (ngắn gọn, rõ ràng, phù hợp Canva AI / Bing Image Creator / Gemini) để minh họa khái niệm "{{chu_de}}" môn {{mon_hoc}} lớp {{lop}}.
Yêu cầu hình ảnh:
- Phong cách: {{phong_cach}}.
- Không chứa chữ nhỏ bị lỗi font (clean visual, no cluttered text).
- Bố cục cân đối, chừa khoảng trống để tôi dễ chèn tiêu đề tiếng Việt lên slide (tỉ lệ 16:9).
Kèm 1 dòng dịch nghĩa tiếng Việt bên dưới mỗi prompt để tôi dễ chọn.`,
    var_hints: 'chu_de: VD: Chu trình nước trong tự nhiên, Mạng nơ-ron nhân tạo',
    tips: 'Luôn dùng prompt tiếng Anh không chứa chữ dài để tránh AI vẽ sai chính tả tiếng Việt.',
    featured: true,
  },
  {
    id: 'img-history-scene',
    title: 'Tạo ảnh bối cảnh Lịch sử / Tác phẩm Văn học cho bài thuyết trình',
    tool_id: 'bing-image',
    category: 'image',
    subjects: ['Lịch sử', 'Ngữ văn', 'Địa lí'],
    grades: ['10', '11', '12'],
    template: `Viết 2 prompt tạo hình ảnh tiếng Anh giàu cảm xúc để minh họa bối cảnh "{{chu_de}}" (môn {{mon_hoc}} lớp {{lop}}) theo phong cách {{phong_cach}}.
Lưu ý bắt buộc:
- Mô tả đúng trang phục, kiến trúc, bối cảnh thiên nhiên đặc trưng của thời kỳ/vùng miền đó.
- Không thêm yếu tố hiện đại sai niên đại (no modern cars, no smartphones, no neon signs).
- Không có chữ trong ảnh (no text, no watermark).`,
    var_hints: 'chu_de: VD: Phố cổ Hội An thế kỷ XVII, Khung cảnh núi rừng Tây Bắc trong Tây Tiến',
    tips: 'Khi dùng ảnh minh họa Lịch sử, nên ghi chú rõ "Hình ảnh minh họa tái hiện bởi AI" ở góc slide.',
    featured: false,
  },
  {
    id: 'img-poster-visual',
    title: 'Tạo hình nền poster tuyên truyền / hoạt động ngoại khóa',
    tool_id: 'canva-ai',
    category: 'image',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Hãy thiết kế mô tả hình nền poster (tiếng Anh để dán vào Canva AI / Gemini) cho sự kiện học sinh THPT về chủ đề: "{{chu_de}}".
- Phong cách: {{phong_cach}}, tươi sáng, năng động, phù hợp tuổi học sinh.
- Bố cục tối giản ở trung tâm để dễ đặt tiêu đề tiếng Việt lớn rõ ràng.
- Gợi ý thêm bộ 3 mã màu (hex) phối chữ nổi bật trên nền ảnh đó.`,
    var_hints: 'chu_de: VD: Ngày hội STEM cấp trường, Sử dụng mạng xã hội an toàn',
    tips: 'Dùng ảnh không chữ + tự gõ chữ tiếng Việt trong Canva giúp poster sắc nét 100%.',
    featured: false,
  },
  {
    id: 'img-english-vocab-comic',
    title: 'Tạo tranh minh họa giúp ghi nhớ từ vựng / thành ngữ Tiếng Anh',
    tool_id: 'gemini',
    category: 'image',
    subjects: ['Tiếng Anh'],
    grades: ['10', '11', '12'],
    template: `Tôi muốn tạo một bức tranh minh họa hài hước, dễ nhớ cho từ vựng / thành ngữ tiếng Anh: "{{chu_de}}" (trình độ lớp {{lop}}).
Hãy tạo trực tiếp hình ảnh (hoặc viết prompt tiếng Anh rõ nét) theo phong cách {{phong_cach}}, thể hiện tình huống đời thường để nhìn vào là nhớ ngay nghĩa của cụm từ. Không ghi đoạn văn dài trong ảnh.`,
    var_hints: 'chu_de: VD: break the ice / procrastination',
    tips: 'Cách học bằng hình ảnh (Dual Coding) giúp tăng khả năng nhớ từ vựng khó.',
    featured: false,
  },

  // === LUYỆN ĐỀ & TỰ KIỂM TRA ===
  {
    id: 'exam-quiz-export',
    title: 'Sinh bộ trắc nghiệm dán thẳng vào web luyện tập chấm điểm',
    tool_id: 'gemini',
    category: 'exam',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Bạn là giáo viên {{mon_hoc}} lớp {{lop}}. Dựa trên tài liệu tôi cung cấp (hoặc SGK mới), hãy tạo đúng {{so_cau}} câu hỏi trắc nghiệm khách quan về chủ đề "{{chu_de}}" ở mức độ {{do_kho}}.

YÊU CẦU ĐỊNH DẠNG BẮT BUỘC (không thêm lời chào):
Câu 1: [Nội dung câu hỏi]
A. [Phương án A]
B. [Phương án B]
C. [Phương án C]
D. [Phương án D]
Đáp án: [A/B/C/D]
Giải thích: [Giải thích ngắn gọn 1-2 câu]

Tiếp tục đánh số đến Câu {{so_cau}}.`,
    var_hints: 'so_cau: VD: 10; do_kho: VD: Nhận biết - Thông hiểu',
    tips: 'Copy toàn bộ kết quả AI trả lời rồi dán sang tab "Luyện tập" để làm bài có chấm điểm ngay!',
    featured: true,
  },
  {
    id: 'exam-flashcard-export',
    title: 'Sinh bộ Flashcard Hỏi–Đáp dán thẳng vào web tự lật thẻ',
    tool_id: 'notebooklm',
    category: 'exam',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Từ nguồn tài liệu môn {{mon_hoc}} lớp {{lop}} về "{{chu_de}}", hãy tạo đúng {{so_cau}} thẻ Flashcard súc tích để tôi ôn nhanh trước giờ kiểm tra ({{muc_tieu}}).

YÊU CẦU ĐỊNH DẠNG BẮT BUỘC (không thêm lời mở đầu):
Hỏi: [Câu hỏi, khái niệm hoặc công thức cần nhớ]
Đáp: [Câu trả lời ngắn gọn, chính xác]
Gợi ý: [Mẹo nhớ nhanh nếu có]

Mỗi thẻ cách nhau 1 dòng trống.`,
    var_hints: 'so_cau: VD: 10; muc_tieu: VD: Kiểm tra miệng 5 phút',
    tips: 'Dán trực tiếp vào tab "Luyện tập" (chế độ Flashcard) để lật thẻ bằng phím Space.',
    featured: false,
  },
  {
    id: 'exam-socratic-check',
    title: 'Luyện trả lời vấn đáp & kiểm tra lỗ hổng kiến thức',
    tool_id: 'chatgpt',
    category: 'exam',
    subjects: ['Tất cả'],
    grades: ['10', '11', '12'],
    template: `Hãy đóng vai giáo viên {{mon_hoc}} lớp {{lop}} đang kiểm tra miệng tôi về chủ đề "{{chu_de}}" (mục tiêu: {{muc_tieu}}).
Quy tắc:
- Hỏi tôi TỪNG CÂU MỘT (từ dễ đến khó), không đưa đáp án trước.
- Chờ tôi trả lời xong thì nhận xét điểm đúng, chỉ ra chỗ thiếu/hiểu sai và chấm điểm /10.
- Sau 5 câu, tổng kết những phần tôi cần ôn lại kỹ nhất.`,
    var_hints: 'chu_de: VD: Quang hợp ở thực vật, Vòng lặp trong Python',
    tips: 'Đây là cách học chủ động (Active Recall) hiệu quả hơn nhiều so với chỉ đọc lại vở.',
    featured: false,
  },
  {
    id: 'exam-error-review',
    title: 'Phân tích câu làm sai & tạo bài tập tương tự để không lặp lỗi',
    tool_id: 'gemini',
    category: 'exam',
    subjects: ['Toán', 'Vật lí', 'Hóa học', 'Tiếng Anh', 'Tin học'],
    grades: ['10', '11', '12'],
    template: `Tôi đang làm bài môn {{mon_hoc}} lớp {{lop}} về "{{chu_de}}" nhưng làm sai hoặc chưa chắc chắn câu này:

{{noi_dung}}

Hãy giúp tôi:
1. Chỉ rõ bản chất lỗi sai tôi thường mắc phải ở dạng bài này.
2. Hướng dẫn cách giải ngắn gọn, dễ hiểu nhất.
3. Tạo thêm 2 bài tập tương tự (KHÔNG đưa đáp án ngay) để tôi tự làm lại kiểm chứng.`,
    var_hints: 'noi_dung: Dán đề bài và cách làm sai của bạn',
    tips: 'Sửa được 1 lỗi sai hiểu sâu đáng giá hơn làm thêm 10 câu quen tay.',
    featured: false,
  },
];

export const DEFAULT_PLAYBOOKS: PlaybookItem[] = [
  {
    id: 'midterm-pdf-sprint',
    title: 'Ôn thi giữa kỳ / cuối kỳ từ file PDF 30 trang trong 45 phút',
    goal: 'Có đề cương trọng tâm 1 trang + danh sách checklist + bộ 10 câu trắc nghiệm tự chấm điểm trên web.',
    duration: '45 phút',
    subjects: ['Tất cả'],
    steps: [
      {
        title: 'Bước 1: Nạp tài liệu & rút trích đề cương chuẩn',
        instruction:
          'Mở NotebookLM, tải lên file PDF bài giảng/SGK/đề cương trường rồi chạy prompt soạn đề cương để đảm bảo bám sát nguồn.',
        tool_id: 'notebooklm',
        prompt_id: 'nlm-study-guide',
      },
      {
        title: 'Bước 2: Chuyển đề cương thành checklist ôn tập',
        instruction:
          'Nhờ Gemini tách các đầu mục thành danh sách gạch đầu dòng rồi dán vào trang "Góc tập trung" để tick dần khi ôn.',
        tool_id: 'gemini',
        prompt_id: 'outline-chapter-checklist',
      },
      {
        title: 'Bước 3: Tạo 10 câu trắc nghiệm & dán vào web tự luyện',
        instruction:
          'Dùng prompt xuất trắc nghiệm chuẩn, copy kết quả AI rồi dán vào trang "Luyện tập" để làm bài có chấm điểm và xem giải thích.',
        tool_id: 'gemini',
        prompt_id: 'exam-quiz-export',
      },
      {
        title: 'Bước 4: Kiểm chứng lại các công thức / số liệu quan trọng',
        instruction:
          'Mở lại trang SGK/PDF hoặc dùng Perplexity kiểm chứng mọi con số, mốc thời gian trước khi học thuộc lòng.',
        tool_id: 'perplexity',
        prompt_id: 'pdf-fact-check',
      },
    ],
  },
  {
    id: 'presentation-visual-kit',
    title: 'Thiết kế bài thuyết trình nhóm đẹp từ tài liệu lớp',
    goal: 'Bộ slide 8–10 trang mạch lạc kèm hình ảnh minh họa đồng bộ và sơ đồ tư duy trực quan.',
    duration: '40 phút',
    subjects: ['Lịch sử', 'Địa lí', 'Ngữ văn', 'Sinh học', 'GDKT&PL', 'Tin học'],
    steps: [
      {
        title: 'Bước 1: Đọc nhanh tài liệu & lọc luận điểm chính',
        instruction: 'Dùng ChatPDF hoặc NotebookLM tóm tắt file tài liệu nhóm để tránh nhồi quá nhiều chữ lên slide.',
        tool_id: 'chatpdf',
        prompt_id: 'pdf-executive-summary',
      },
      {
        title: 'Bước 2: Lên dàn ý 8–10 slide & lời dẫn thuyết trình',
        instruction: 'Dùng prompt soạn dàn ý slide để có cấu trúc ngắn gọn (tối đa 3–4 gạch đầu dòng mỗi slide) rồi dựng nháp trên Gamma.',
        tool_id: 'gamma',
        prompt_id: 'outline-slide-structure',
      },
      {
        title: 'Bước 3: Tạo hình ảnh minh họa đồng bộ phong cách',
        instruction: 'Lấy prompt tiếng Anh tạo ảnh không chữ, dán vào Canva AI hoặc Bing Image Creator để có ảnh sạch nét.',
        tool_id: 'canva-ai',
        prompt_id: 'img-concept-illustration',
      },
      {
        title: 'Bước 4: Chuyển số liệu / quy trình thành sơ đồ Napkin AI',
        instruction: 'Dán các đoạn tóm tắt quan trọng vào Napkin AI để lấy biểu đồ/timeline chèn vào slide cho dễ hiểu.',
        tool_id: 'napkin-ai',
        prompt_id: 'outline-mindmap-napkin',
      },
    ],
  },
  {
    id: 'stem-feynman-mastery',
    title: 'Chinh phục 1 chương Toán / Lý / Hóa khó theo phương pháp Feynman',
    goal: 'Hiểu sâu bản chất công thức, nắm rõ bẫy đề thi và làm chắc dạng bài hay sai.',
    duration: '35 phút',
    subjects: ['Toán', 'Vật lí', 'Hóa học', 'Sinh học', 'Tin học'],
    steps: [
      {
        title: 'Bước 1: Hiểu bản chất bằng ngôn ngữ đời thường',
        instruction: 'Dùng NotebookLM hoặc Gemini giải thích bài học từ ví dụ thực tế trước khi học thuộc công thức.',
        tool_id: 'notebooklm',
        prompt_id: 'nlm-feynman-tutor',
      },
      {
        title: 'Bước 2: Bóc tách các dạng bài tập trong file PDF',
        instruction: 'Đưa chuyên đề bài tập PDF vào để phân loại dấu hiệu nhận biết và quy trình giải từng bước.',
        tool_id: 'gemini',
        prompt_id: 'pdf-math-solution-guide',
      },
      {
        title: 'Bước 3: Phân tích ngay các câu bạn làm sai',
        instruction: 'Dán câu sai kèm cách làm của bạn để AI chỉ ra lỗi tư duy và ra 2 bài tương tự để tự luyện lại.',
        tool_id: 'gemini',
        prompt_id: 'exam-error-review',
      },
    ],
  },
  {
    id: 'humanities-active-recall',
    title: 'Hệ thống hóa Văn / Sử / Địa & tự luyện Flashcard nhớ lâu',
    goal: 'Có bảng so sánh dễ nhớ, audio nghe lại khi rảnh và bộ Flashcard lật thẻ trên điện thoại.',
    duration: '30 phút',
    subjects: ['Ngữ văn', 'Lịch sử', 'Địa lí', 'Tiếng Anh'],
    steps: [
      {
        title: 'Bước 1: Lập bảng so sánh các giai đoạn / tác phẩm dễ nhầm',
        instruction: 'Tải bài học lên NotebookLM và lập bảng đối chiếu tiêu chí rõ ràng để tránh râu ông nọ cắm cằm bà kia.',
        tool_id: 'notebooklm',
        prompt_id: 'nlm-compare-table',
      },
      {
        title: 'Bước 2: Xuất bộ Flashcard Hỏi–Đáp về chủ đề vừa học',
        instruction: 'Dùng prompt tạo Flashcard rồi dán vào trang "Luyện tập" để tự ôn lại bằng phím Space.',
        tool_id: 'notebooklm',
        prompt_id: 'exam-flashcard-export',
      },
      {
        title: 'Bước 3: Luyện kiểm tra miệng phản xạ với AI',
        instruction: 'Vào vai trả lời từng câu hỏi 1-1 với ChatGPT để biến kiến thức đọc hiểu thành ngôn ngữ của riêng bạn.',
        tool_id: 'chatgpt',
        prompt_id: 'exam-socratic-check',
      },
    ],
  },
];

export const SAMPLE_DECKS: StudyDeck[] = [
  {
    id: 'sample-quiz-ai-digital-citizen',
    title: 'Tin học THPT — Trí tuệ nhân tạo & Công dân số',
    subject: 'Tin học',
    mode: 'quiz',
    createdAt: '2026-12-29T00:00:00.000Z',
    isSample: true,
    questions: [
      {
        id: 'sq-1',
        question: 'Điểm mạnh lớn nhất của Google NotebookLM so với công cụ chat AI thông thường khi ôn thi là gì?',
        options: [
          { key: 'A', text: 'Tự động làm bài kiểm tra thay học sinh' },
          { key: 'B', text: 'Trả lời bám sát nguồn tài liệu tải lên kèm trích dẫn cụ thể' },
          { key: 'C', text: 'Chỉnh sửa video 4K chuyên nghiệp' },
          { key: 'D', text: 'Không bao giờ cần người dùng kiểm tra lại thông tin' },
        ],
        answer: 'B',
        explanation:
          'NotebookLM chỉ ưu tiên dựa trên nguồn PDF/slide bạn cung cấp và dẫn chứng vị trí nguồn, giúp giảm đáng kể hiện tượng "ảo giác AI".',
      },
      {
        id: 'sq-2',
        question: 'Hiện tượng "ảo giác AI" (AI Hallucination) là gì?',
        options: [
          { key: 'A', text: 'AI bị mất kết nối mạng Internet' },
          { key: 'B', text: 'AI từ chối trả lời câu hỏi bài tập' },
          { key: 'C', text: 'AI tạo ra thông tin sai sự thật hoặc bịa số liệu nhưng giọng điệu rất tự tin' },
          { key: 'D', text: 'AI tạo ra hình ảnh có độ phân giải thấp' },
        ],
        answer: 'C',
        explanation:
          'AI tạo sinh dự đoán chuỗi từ có xác suất cao nên đôi khi bịa mốc lịch sử, công thức hoặc trích dẫn nếu không có nguồn kiểm chứng.',
      },
      {
        id: 'sq-3',
        question: 'Trong công thức viết prompt R–C–T–F, chữ "F" (Format) có nghĩa là gì?',
        options: [
          { key: 'A', text: 'Định dạng kết quả đầu ra mong muốn (bảng, gạch đầu dòng, JSON...)' },
          { key: 'B', text: 'Số lượng tài khoản miễn phí' },
          { key: 'C', text: 'Kích thước tệp PDF tải lên' },
          { key: 'D', text: 'Tên công cụ tạo hình ảnh' },
        ],
        answer: 'A',
        explanation:
          'Quy định rõ Format giúp AI trình bày gọn gàng, đúng cấu trúc để học sinh dễ đọc hoặc dán thẳng vào công cụ ôn tập.',
      },
      {
        id: 'sq-4',
        question: 'Khi tạo hình ảnh minh họa cho slide tiếng Việt bằng AI, mẹo nào giúp hình đẹp và ít lỗi nhất?',
        options: [
          { key: 'A', text: 'Bắt AI viết cả đoạn văn dài 50 chữ vào trong hình' },
          { key: 'B', text: 'Tạo ảnh nền/minh họa không chứa chữ bằng prompt tiếng Anh rồi tự chèn chữ tiếng Việt trên Canva' },
          { key: 'C', text: 'Không mô tả phong cách hình ảnh' },
          { key: 'D', text: 'Chỉ gõ duy nhất 1 từ khóa chung chung' },
        ],
        answer: 'B',
        explanation:
          'Các công cụ tạo ảnh vẫn dễ lỗi dấu tiếng Việt nếu vẽ chữ dài; tách riêng ảnh minh họa và lớp chữ giúp slide sắc nét.',
      },
      {
        id: 'sq-5',
        question: 'Hành vi nào sau đây thể hiện sử dụng AI có trách nhiệm và liêm chính học thuật?',
        options: [
          { key: 'A', text: 'Copy nguyên bài văn AI viết để nộp làm bài của mình' },
          { key: 'B', text: 'Nhờ AI giải thích lỗi sai, gợi ý dàn ý rồi tự viết lại bằng hiểu biết cá nhân' },
          { key: 'C', text: 'Dùng số liệu lịch sử do AI đưa ra mà không kiểm chứng lại SGK' },
          { key: 'D', text: 'Chia sẻ mật khẩu và thông tin cá nhân nhạy cảm lên khung chat AI' },
        ],
        answer: 'B',
        explanation:
          'Dùng AI như một gia sư phản biện giúp bạn thực sự nắm vững kiến thức và giữ đúng đạo đức học tập.',
      },
      {
        id: 'sq-6',
        question: 'Phương pháp học chủ động nào kết hợp tốt nhất với công cụ Flashcard và Quiz?',
        options: [
          { key: 'A', text: 'Active Recall (Chủ động gợi nhớ) kết hợp tự kiểm tra lại câu sai' },
          { key: 'B', text: 'Đọc đi đọc lại tài liệu một cách thụ động suốt 4 giờ' },
          { key: 'C', text: 'Chép lại y nguyên sách giáo khoa không suy nghĩ' },
          { key: 'D', text: 'Chỉ học sát giờ thi 10 phút' },
        ],
        answer: 'A',
        explanation:
          'Ép não tự truy xuất câu trả lời qua Flashcard và trắc nghiệm giúp ghi nhớ lâu hơn rất nhiều so với đọc thụ động.',
      },
    ],
  },
  {
    id: 'sample-fc-prompt-skills',
    title: 'Kỹ năng học thông minh với NotebookLM & Prompt',
    subject: 'Tin học',
    mode: 'flashcard',
    createdAt: '2026-12-29T00:00:00.000Z',
    isSample: true,
    flashcards: [
      {
        id: 'sfc-1',
        front: 'Công thức R–C–T–F khi viết Prompt gồm những thành phần nào?',
        back: 'Role (Vai trò) – Context (Bối cảnh) – Task (Nhiệm vụ cụ thể) – Format (Định dạng đầu ra).',
        hint: '4 yếu tố giúp AI trả lời trúng ý ngay từ lần đầu',
      },
      {
        id: 'sfc-2',
        front: 'Khi nào nên ưu tiên NotebookLM thay vì hỏi trực tiếp ChatGPT/Gemini?',
        back: 'Khi bạn đã có sẵn tài liệu chuẩn (SGK PDF, slide giáo viên, đề cương trường) và muốn câu trả lời bám sát nguồn kèm trích dẫn.',
        hint: 'Từ khóa: Source-grounded (bám sát nguồn)',
      },
      {
        id: 'sfc-3',
        front: 'Kỹ thuật học Feynman với AI là làm như thế nào?',
        back: 'Nhờ AI giải thích bài khó bằng ví dụ đời thường đơn giản, sau đó bạn tự diễn đạt lại bằng lời của mình để AI chỉ ra chỗ hiểu thiếu.',
        hint: 'Giảng lại cho người chưa biết gì',
      },
      {
        id: 'sfc-4',
        front: '5 điểm cần Fact-check khi dùng AI để ôn thi THPT?',
        back: '1) Công thức Toán/Lý/Hóa; 2) Số liệu & mốc Lịch sử/Địa lí; 3) Trích dẫn câu thơ/tác phẩm Văn; 4) Link nguồn dẫn chứng; 5) Đáp án trắc nghiệm AI tự giải.',
        hint: 'Không tin tuyệt đối 100% câu trả lời đầu tiên',
      },
      {
        id: 'sfc-5',
        front: 'Audio Overview trong NotebookLM hữu ích nhất khi nào?',
        back: 'Khi muốn nghe tóm tắt ôn lại bài học dưới dạng podcast hội thoại lúc nghỉ mắt, đi xe bus hoặc ôn nhẹ trước khi ngủ.',
        hint: 'Nhớ dùng nút Customize để yêu cầu tiếng Việt',
      },
      {
        id: 'sfc-6',
        front: 'Tại sao không nên chia sẻ thông tin cá nhân nhạy cảm cho chatbot AI?',
        back: 'Vì dữ liệu hội thoại có thể được lưu trữ hoặc dùng để cải thiện mô hình trên máy chủ bên thứ ba.',
        hint: 'An toàn thông tin số cho học sinh THPT',
      },
    ],
  },
];

export const DEFAULT_OUTLINES: SubjectOutline[] = [
  {
    id: 'sample-outline-1',
    subject: 'Tin học',
    title: 'Ôn tập sử dụng AI hiệu quả trong học tập',
    createdAt: '2026-12-29T00:00:00.000Z',
    tasks: [
      { id: 'ot-1', text: 'Tải file PDF bài giảng vào NotebookLM và tạo đề cương trọng tâm', done: true },
      { id: 'ot-2', text: 'Thực hành điền biến môn/lớp ở Thư viện Prompt và copy sang Gemini', done: false },
      { id: 'ot-3', text: 'Tạo thử 1 bộ 10 câu trắc nghiệm dán vào tab Luyện tập', done: false },
      { id: 'ot-4', text: 'Kiểm chứng lại 2 số liệu quan trọng bằng SGK hoặc Perplexity', done: false },
    ],
  },
];
