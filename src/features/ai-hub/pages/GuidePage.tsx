import React from 'react';
import { Check, Printer } from 'lucide-react';

interface GuidePageProps {
  factCheckDone: string[];
  onToggleFactCheck: (id: string) => void;
}

const FACT_CHECK_ITEMS = [
  {
    id: 'fc-formula',
    num: '01',
    title: 'Kiểm tra lại công thức Toán, Vật lí, Hóa học',
    desc: 'Đối chiếu dấu cộng/trừ, số mũ, đơn vị đo (SI) và điều kiện xác định với SGK hoặc vở ghi trên lớp.',
  },
  {
    id: 'fc-numbers',
    num: '02',
    title: 'Đối chiếu mốc thời gian & số liệu Lịch sử / Địa lí',
    desc: 'AI dễ nhớ nhầm năm hoặc số liệu thống kê cũ. Luôn kiểm tra lại trong tài liệu gốc hoặc Perplexity có link nguồn.',
  },
  {
    id: 'fc-quotes',
    num: '03',
    title: 'Kiểm chứng trích dẫn Ngữ văn (câu thơ, nhận định)',
    desc: 'Nhiều chatbot tự ghép câu thơ hoặc gán sai tên tác giả. Hãy mở sách đối chiếu từng chữ trước khi đưa vào bài.',
  },
  {
    id: 'fc-sources',
    num: '04',
    title: 'Bấm mở trực tiếp nguồn dẫn chứng trong NotebookLM',
    desc: 'Đừng chỉ đọc bản tóm tắt — click trực tiếp số trích dẫn [1], [2] để xác nhận AI hiểu đúng đoạn PDF gốc.',
  },
  {
    id: 'fc-quiz',
    num: '05',
    title: 'Tự giải thử lại các đáp án trắc nghiệm AI tạo ra',
    desc: 'Đôi khi AI viết lời giải đúng nhưng ghi nhầm chữ cái đáp án (A/B/C/D). Lưu ý kỹ ở bài tính toán.',
  },
];

const RCTF_PARTS = [
  {
    key: 'R',
    name: 'Role — Vai trò',
    pigment: '#0038FF',
    desc: 'Gán cho AI vai phù hợp để câu trả lời đúng độ sâu.',
    example: '“Đóng vai giáo viên Vật lí lớp 11 có kinh nghiệm ôn thi...”',
  },
  {
    key: 'C',
    name: 'Context — Bối cảnh',
    pigment: '#137A58',
    desc: 'Cho biết lớp, mức độ hiện tại và tài liệu đang học.',
    example: '“Tôi đang ôn giữa kỳ từ file PDF chương 2 và hay nhầm dấu...”',
  },
  {
    key: 'T',
    name: 'Task — Nhiệm vụ',
    pigment: '#E5411A',
    desc: 'Nêu cụ thể việc cần làm và giới hạn cần tránh.',
    example: '“Lập đề cương gồm 3 phần, KHÔNG giải hộ cả bài văn...”',
  },
  {
    key: 'F',
    name: 'Format — Định dạng',
    pigment: '#0E8A8C',
    desc: 'Yêu cầu trình bày để dễ đọc hoặc dán vào công cụ ôn.',
    example: '“Trình bày dạng bảng so sánh / checklist gạch đầu dòng / JSON.”',
  },
];

const COMPARISONS = [
  {
    topic: '01 / ÔN BÀI HÓA · TOÁN',
    weak: '“Giải thích hộ bài este này đi.”',
    strong:
      '“Đóng vai giáo viên Hóa 12. Dựa trên file PDF đã tải lên, giải thích ngắn gọn tính chất hóa học của este bằng 1 ví dụ đời sống, nêu 3 lỗi sai hay gặp và cho 2 câu hỏi tự kiểm tra.”',
  },
  {
    topic: '02 / TẠO ẢNH SLIDE LỊCH SỬ',
    weak: '“Vẽ ảnh lịch sử Việt Nam đẹp.”',
    strong:
      '“Viết prompt tiếng Anh tạo ảnh minh họa phố cổ Hội An thế kỷ XVII, phong cách watercolor giáo khoa, ánh sáng ấm, đúng trang phục xưa, không yếu tố hiện đại, KHÔNG có chữ trong ảnh (16:9).”',
  },
];

export const GuidePage: React.FC<GuidePageProps> = ({ factCheckDone, onToggleFactCheck }) => {
  const checkedCount = FACT_CHECK_ITEMS.filter((i) => factCheckDone.includes(i.id)).length;

  return (
    <div className="space-y-8">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4"
        style={{ borderBottom: '1px solid var(--ink)' }}
      >
        <div className="space-y-1.5">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>06 / CẨM NANG DÙNG AI THÔNG MINH &amp; AN TOÀN</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em]" style={{ color: 'var(--ink)' }}>
            Phiếu tham chiếu nhanh cho học sinh THPT
          </h1>
          <p className="text-[13.5px]" style={{ color: 'var(--ink-soft)' }}>
            Dùng AI như một gia sư phản biện thay vì tin mù quáng vào câu trả lời đầu tiên.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print btn btn--outline shrink-0"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>In bản A4</span>
        </button>
      </div>

      {/* Section 1: 5-Point Fact-Check */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
            A / CHECKLIST 5 ĐIỂM CHỐNG “ẢO GIÁC AI” (FACT-CHECK)
          </span>
          <span
            className="px-2.5 py-0.5 mono text-[10.5px] font-bold uppercase"
            style={{ border: '1px solid var(--ink)', background: 'var(--surface-alt)', color: 'var(--ink)' }}
          >
            {checkedCount} / {FACT_CHECK_ITEMS.length} ĐÃ KIỂM
          </span>
        </div>

        <div className="swiss-grid">
          {FACT_CHECK_ITEMS.map((item) => {
            const done = factCheckDone.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleFactCheck(item.id)}
                className="swiss-cell w-full min-h-[48px] flex items-start gap-3.5 p-4 text-left cursor-pointer hover:bg-[var(--surface-alt)]"
                style={{ background: done ? 'var(--surface-alt)' : 'var(--surface-elevated)' }}
              >
                <span
                  className="mt-0.5 w-5 h-5 shrink-0 flex items-center justify-center"
                  style={{
                    border: `1px solid ${done ? '#137A58' : 'var(--ink)'}`,
                    background: done ? '#137A58' : 'transparent',
                    color: '#FAF7F0',
                  }}
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                </span>
                <div className="space-y-1">
                  <div className="font-display font-bold text-[14.5px] flex items-baseline gap-2" style={{ color: 'var(--ink)' }}>
                    <span className="mono text-[11px]" style={{ color: 'var(--accent)' }}>
                      {item.num}
                    </span>
                    <span style={{ textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.65 : 1 }}>
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: R-C-T-F Matrix */}
      <section className="space-y-3">
        <div className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
          B / CÔNG THỨC VIẾT PROMPT CHUẨN R–C–T–F
        </div>

        <div className="swiss-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {RCTF_PARTS.map((part) => (
            <div key={part.key} className="swiss-cell p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div
                  className="w-9 h-9 font-display font-bold text-lg flex items-center justify-center"
                  style={{ background: part.pigment, color: '#FAF7F0' }}
                >
                  {part.key}
                </div>
                <div className="font-display font-bold text-[15px]" style={{ color: 'var(--ink)' }}>
                  {part.name}
                </div>
                <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                  {part.desc}
                </p>
              </div>
              <div
                className="p-2.5 mono text-[11px] leading-relaxed"
                style={{ background: 'var(--surface-base)', border: '1px solid var(--rule)', color: 'var(--ink-soft)' }}
              >
                {part.example}
              </div>
            </div>
          ))}
        </div>

        {/* Weak vs Strong Comparison Table */}
        <div className="swiss-grid grid grid-cols-1 md:grid-cols-2">
          {COMPARISONS.map((c) => (
            <div key={c.topic} className="swiss-cell p-5 space-y-3">
              <div className="mono text-[10.5px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
                {c.topic}
              </div>
              <div
                className="p-3 space-y-1"
                style={{ borderLeft: '2px solid var(--accent)', background: 'var(--surface-base)' }}
              >
                <div className="mono text-[10px] font-bold uppercase" style={{ color: 'var(--accent)' }}>
                  ✕ PROMPT YẾU
                </div>
                <p className="text-[12.5px]" style={{ color: 'var(--ink-soft)' }}>
                  {c.weak}
                </p>
              </div>
              <div
                className="p-3 space-y-1"
                style={{ borderLeft: '2px solid #137A58', background: 'var(--surface-alt)' }}
              >
                <div className="mono text-[10px] font-bold uppercase" style={{ color: '#137A58' }}>
                  ✓ PROMPT MẠNH (R–C–T–F)
                </div>
                <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--ink)' }}>
                  {c.strong}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Academic Integrity Matrix */}
      <section className="space-y-3">
        <div className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink)' }}>
          C / NGUYÊN TẮC LIÊM CHÍNH HỌC THUẬT
        </div>

        <div className="swiss-grid grid grid-cols-1 md:grid-cols-2">
          <div className="swiss-cell p-5 space-y-3" style={{ borderTop: '2px solid #137A58' }}>
            <div className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: '#137A58' }}>
              ✓ NÊN — DÙNG AI LÀM GIA SƯ PHẢN BIỆN
            </div>
            <ul className="space-y-2 text-[13px] leading-relaxed list-disc pl-5" style={{ color: 'var(--ink-soft)' }}>
              <li>Nhờ AI giải thích phần chưa hiểu bằng ví dụ đơn giản hơn.</li>
              <li>Nhờ AI chỉ lỗi sai trong bài tự làm và ra 2 bài tương tự để luyện.</li>
              <li>Tạo dàn ý, kiểm tra ngữ pháp, lập bảng so sánh rồi tự viết lại bằng lời của mình.</li>
              <li>Ghi chú rõ nếu sử dụng hình ảnh minh họa do AI tạo trong bài thuyết trình.</li>
            </ul>
          </div>

          <div className="swiss-cell p-5 space-y-3" style={{ borderTop: '2px solid var(--accent)' }}>
            <div className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--accent)' }}>
              ✕ KHÔNG NÊN — CHÉP BÀI ĐỐI PHÓ
            </div>
            <ul className="space-y-2 text-[13px] leading-relaxed list-disc pl-5" style={{ color: 'var(--ink-soft)' }}>
              <li>Copy nguyên bài văn, bài báo cáo do AI viết để nộp như sản phẩm cá nhân.</li>
              <li>Tin 100% đáp án hoặc số liệu AI đưa ra mà không đối chiếu SGK.</li>
              <li>Dùng AI làm hộ bài tập khi chưa tự suy nghĩ — đến lúc thi giấy sẽ hổng kiến thức.</li>
              <li>Nhập thông tin cá nhân nhạy cảm (số điện thoại, mật khẩu, địa chỉ) vào khung chat AI.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
