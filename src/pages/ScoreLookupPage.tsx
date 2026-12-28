import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Lock,
  Maximize2,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  AtelierBrandGlyph,
  CornerCrosshairs,
  CuttingMatBackdrop,
  SurfaceSwitcher,
} from "../components/ui/AtelierPrimitives";

export interface LookupRecord {
  id: string;
  className: string;
  stt: number | null;
  sbd: string;
  studentCode: string;
  studentName: string;
  examCode: string;
  part1CorrectCount: number;
  part1Count: number;
  part1Score: number;
  part2Score: number;
  totalScore: number;
  createdAt: number;
  imageFile: string | null;
}

export interface LookupManifest {
  version: number;
  examName: string;
  exportedAt: string;
  totalRecords: number;
  totalImages: number;
  classes: string[];
  records: LookupRecord[];
}

function normalizeVietnamese(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ");
}

function normalizeExamCode(str: string): string {
  const cleaned = str.trim().toUpperCase().replace(/\s+/g, "");
  if (!cleaned) return "";
  return cleaned.replace(/^0+/, "") || "0";
}

export const ScoreLookupPage: React.FC = () => {
  const { user } = useAuth();
  const isInstructor = user?.role === "instructor";
  const [manifest, setManifest] = useState<LookupManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedClass, setSelectedClass] = useState("ALL");
  const [nameInput, setNameInput] = useState("");
  const [examCodeInput, setExamCodeInput] = useState("");
  const [matchedRecord, setMatchedRecord] = useState<LookupRecord | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [needsClassDisambiguation, setNeedsClassDisambiguation] =
    useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const baseUrl = import.meta.env.BASE_URL || "/";
  const manifestUrl = `${baseUrl}tra-cuu-hk1/index.json`;

  const loadManifest = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch(manifestUrl, { cache: "no-cache" });
      if (!res.ok) {
        throw new Error(
          res.status === 404
            ? "Chưa có dữ liệu tra cứu tại public/tra-cuu-hk1/index.json"
            : `Không thể tải dữ liệu (HTTP ${res.status})`
        );
      }
      const data = (await res.json()) as LookupManifest;
      if (!data || !Array.isArray(data.records)) {
        throw new Error("Cấu trúc file index.json không hợp lệ.");
      }
      setManifest(data);
    } catch (err) {
      setManifest(null);
      setLoadError(
        err instanceof Error ? err.message : "Chưa nạp gói dữ liệu tra cứu."
      );
    } finally {
      setLoading(false);
    }
  }, [manifestUrl]);

  useEffect(() => {
    void loadManifest();
  }, [loadManifest]);

  const classOptions = useMemo(() => {
    if (!manifest) return [];
    const list =
      manifest.classes && manifest.classes.length > 0
        ? manifest.classes
        : Array.from(new Set(manifest.records.map((r) => r.className)));
    return [...list].sort((a, b) =>
      a.localeCompare(b, "vi", { numeric: true })
    );
  }, [manifest]);

  const clearPreviousResult = () => {
    setMatchedRecord(null);
    setLookupError("");
    setNeedsClassDisambiguation(false);
    setLightboxOpen(false);
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError("");
    setNeedsClassDisambiguation(false);
    setLightboxOpen(false);

    if (!manifest) return;

    const normName = normalizeVietnamese(nameInput);
    const normCode = normalizeExamCode(examCodeInput);

    if (!normName || !normCode) {
      setMatchedRecord(null);
      setLookupError("Vui lòng nhập đầy đủ Họ và tên và Mã đề của em.");
      return;
    }

    const matches = manifest.records.filter((r) => {
      if (selectedClass !== "ALL" && r.className !== selectedClass) {
        return false;
      }
      return (
        normalizeVietnamese(r.studentName) === normName &&
        normalizeExamCode(r.examCode) === normCode
      );
    });

    if (matches.length === 1) {
      setMatchedRecord(matches[0]);
    } else if (matches.length > 1) {
      setMatchedRecord(null);
      setNeedsClassDisambiguation(true);
      setLookupError(
        "Có hơn 1 học sinh trùng họ tên và mã đề ở các lớp khác nhau. Em hãy chọn đúng Lớp ở mục 01 rồi bấm Tra cứu lại."
      );
    } else {
      setMatchedRecord(null);
      setLookupError(
        "Không tìm thấy bài thi khớp với Họ tên và Mã đề vừa nhập. Hãy kiểm tra lại chính tả họ tên đầy đủ (đúng như danh sách lớp) và mã đề trên tờ bài làm."
      );
    }
  };

  const handleResetLookup = () => {
    setNameInput("");
    setExamCodeInput("");
    setSelectedClass("ALL");
    clearPreviousResult();
  };

  const imageUrl = matchedRecord?.imageFile
    ? `${baseUrl}tra-cuu-hk1/${matchedRecord.imageFile}`
    : "";

  return (
    <div className="relative min-h-screen text-primary flex flex-col">
      <CuttingMatBackdrop stamp="ATELIER · TRA CỨU ĐIỂM HK1 · STATIC" />

      {/* Top 52px Atelier Bar */}
      <header
        className="relative z-20 h-[52px] backdrop-blur-[2px] border-b border-grid-strong px-3 sm:px-6 flex items-center justify-between gap-2 shrink-0"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={user ? (isInstructor ? "/admin" : "/") : "/login"}
            className="h-8 px-2.5 border border-grid-strong bg-surface hover:bg-subtle font-mono text-[10px] font-semibold tracking-wider uppercase inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {user
                ? isInstructor
                  ? "Quản lý lớp"
                  : "Trang chủ"
                : "Đăng nhập"}
            </span>
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <AtelierBrandGlyph size="sm" />
            <div className="flex flex-col leading-none min-w-0">
              <span className="font-display font-bold text-[14px] tracking-[-0.02em] uppercase truncate">
                Tra Cứu Điểm HK1
              </span>
              <span className="font-mono text-[9px] tracking-[0.1em] uppercase text-muted mt-0.5 truncate">
                TIN HỌC 10 · 0 FIREBASE READS
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <SurfaceSwitcher />
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
        {isInstructor && (
          <div className="border border-brand bg-brand-soft px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-primary">
              <ShieldCheck className="w-4 h-4 text-brand-text shrink-0" />
              <span>
                Bạn đang đăng nhập bằng tài khoản{" "}
                <strong>Giáo viên / Admin</strong> — có thể xem toàn bộ bảng
                điểm và ảnh phiếu không cần mã đề.
              </span>
            </div>
            <Link
              to="/admin?tab=hk1"
              className="h-8 px-3 border border-grid-strong bg-primary text-ink-inverse font-mono text-[10px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 hover:opacity-90 shrink-0"
            >
              Mở bảng điểm HK1 đầy đủ →
            </Link>
          </div>
        )}
        {loading ? (
          <div className="relative border border-grid-strong bg-surface p-10 text-center font-mono text-xs text-secondary uppercase tracking-wider">
            <CornerCrosshairs />
            Đang tải dữ liệu tra cứu tĩnh...
          </div>
        ) : !manifest ? (
          <section className="relative border border-grid-strong bg-surface p-6 sm:p-8 space-y-4">
            <CornerCrosshairs />
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>Chưa nạp gói dữ liệu từ điện thoại</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              Chưa tìm thấy dữ liệu bài chấm HK1
            </h1>
            <p className="text-sm text-secondary">
              {loadError || "Chưa có file public/tra-cuu-hk1/index.json."}
            </p>
            <div className="border border-grid-strong bg-subtle p-4 font-mono text-xs text-primary overflow-x-auto space-y-2">
              <div className="text-muted uppercase tracking-wider text-[10px]">
                Chạy lệnh sau trên máy Mac sau khi tải file ZIP từ điện thoại:
              </div>
              <code>
                ./scripts/import_lookup_zip.sh ~/Downloads/goi_tra_cuu_tat_ca_lop.zip
              </code>
            </div>
            <button
              type="button"
              onClick={() => void loadManifest()}
              className="h-9 px-4 border border-grid-strong bg-primary text-ink-inverse font-mono text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 hover:opacity-90"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Thử tải lại
            </button>
          </section>
        ) : (
          <>
            {/* Verification Lookup Form */}
            <section className="relative border border-grid-strong border-t-primary bg-surface p-5 sm:p-7 space-y-5">
              <CornerCrosshairs />
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-grid pb-3.5">
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-text">
                    // TRA CỨU CÁ NHÂN (HỌ TÊN + MÃ ĐỀ)
                  </div>
                  <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
                    {manifest.examName}
                  </h1>
                </div>
                <div className="font-mono text-[11px] text-muted">
                  {classOptions.length} lớp
                </div>
              </div>

              <form onSubmit={handleLookupSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="lookup-class"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-secondary mb-1.5"
                    >
                      01 / Lớp{" "}
                      {needsClassDisambiguation ? (
                        <span className="text-brand-text">*</span>
                      ) : (
                        <span className="text-muted">(tuỳ chọn)</span>
                      )}
                    </label>
                    <select
                      id="lookup-class"
                      value={selectedClass}
                      onChange={(e) => {
                        setSelectedClass(e.target.value);
                        clearPreviousResult();
                      }}
                      className={`w-full h-10 px-3 border bg-canvas text-primary text-sm font-medium focus:outline-none focus:border-brand ${
                        needsClassDisambiguation
                          ? "border-brand"
                          : "border-grid-strong"
                      }`}
                    >
                      <option value="ALL">Tất cả lớp</option>
                      {classOptions.map((cls) => (
                        <option key={cls} value={cls}>
                          Lớp {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor="lookup-name"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-secondary mb-1.5"
                    >
                      02 / Họ và tên đầy đủ{" "}
                      <span className="text-brand-text">*</span>
                    </label>
                    <input
                      id="lookup-name"
                      type="text"
                      required
                      autoComplete="off"
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        clearPreviousResult();
                      }}
                      placeholder="VD: Nguyễn Văn An"
                      className="w-full h-10 px-3 border border-grid-strong bg-canvas text-primary text-sm focus:outline-none focus:border-brand"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="lookup-exam-code"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-secondary mb-1.5"
                    >
                      03 / Mã đề <span className="text-brand-text">*</span>
                    </label>
                    <input
                      id="lookup-exam-code"
                      type="text"
                      required
                      inputMode="numeric"
                      autoComplete="off"
                      value={examCodeInput}
                      onChange={(e) => {
                        setExamCodeInput(e.target.value);
                        clearPreviousResult();
                      }}
                      placeholder="VD: 0561"
                      className="w-full h-10 px-3 border border-grid-strong bg-canvas text-primary font-mono text-sm focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      className="h-10 px-5 border border-grid-strong bg-primary text-ink-inverse font-mono text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
                    >
                      <Search className="w-3.5 h-3.5" />
                      Tra cứu điểm
                    </button>
                    {(matchedRecord ||
                      nameInput ||
                      examCodeInput ||
                      selectedClass !== "ALL") && (
                      <button
                        type="button"
                        onClick={handleResetLookup}
                        className="h-10 px-3.5 border border-grid-strong bg-canvas hover:bg-subtle text-secondary hover:text-primary font-mono text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Nhập lại
                      </button>
                    )}
                  </div>

                  <p className="font-mono text-[11px] text-muted">
                    Nhập đúng đầy đủ Họ và tên (có dấu hoặc không dấu) và Mã đề
                    để xem điểm.
                  </p>
                </div>
              </form>

              {lookupError && (
                <div
                  role="alert"
                  className="border border-brand bg-brand-soft px-4 py-3 flex items-start gap-2.5 text-sm text-brand-text"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{lookupError}</span>
                </div>
              )}
            </section>

            {/* Result Panel (only shown when exact name + examCode matched) */}
            {matchedRecord ? (
              <section className="relative border border-grid-strong border-t-primary bg-surface p-5 sm:p-7 space-y-5">
                <CornerCrosshairs />
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-grid pb-4">
                  <div className="space-y-1 min-w-0">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-text">
                      LỚP {matchedRecord.className} · STT{" "}
                      {matchedRecord.stt !== null
                        ? String(matchedRecord.stt).padStart(2, "0")
                        : "--"}{" "}
                      · MÃ ĐỀ {matchedRecord.examCode || "---"}
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight break-words">
                      {matchedRecord.studentName || "Chưa có tên học sinh"}
                    </h2>
                    {matchedRecord.studentCode && (
                      <div className="font-mono text-xs text-muted">
                        Mã HS: {matchedRecord.studentCode}
                      </div>
                    )}
                  </div>

                  <div className="flex items-start gap-3 shrink-0">
                    <div className="border border-grid-strong bg-primary text-ink-inverse px-4 py-2.5 text-center">
                      <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] opacity-75">
                        Tổng điểm
                      </div>
                      <div className="font-display text-3xl font-bold leading-none mt-1">
                        {matchedRecord.totalScore}
                        <span className="text-sm font-normal opacity-75">
                          {" "}
                          / 10
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="border border-grid bg-subtle p-3">
                    <div className="font-mono text-[10px] uppercase text-muted">
                      Phần I ({matchedRecord.part1CorrectCount}/
                      {matchedRecord.part1Count})
                    </div>
                    <div className="font-mono text-lg font-bold mt-1">
                      {matchedRecord.part1Score} đ
                    </div>
                  </div>
                  <div className="border border-grid bg-subtle p-3">
                    <div className="font-mono text-[10px] uppercase text-muted">
                      Phần II (Đ/S)
                    </div>
                    <div className="font-mono text-lg font-bold mt-1">
                      {matchedRecord.part2Score} đ
                    </div>
                  </div>
                  <div className="border border-grid bg-subtle p-3">
                    <div className="font-mono text-[10px] uppercase text-muted">
                      Mã đề
                    </div>
                    <div className="font-mono text-lg font-bold mt-1">
                      {matchedRecord.examCode || "---"}
                    </div>
                  </div>
                </div>

                {imageUrl ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-secondary">
                        Ảnh phiếu đã chấm (xanh: đúng · đỏ: sai · vàng: nghi ngờ)
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(true)}
                        className="h-8 px-2.5 border border-grid-strong bg-canvas hover:bg-subtle font-mono text-[10px] font-semibold uppercase inline-flex items-center gap-1.5"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        Phóng to
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="block w-full border border-grid-strong bg-subtle overflow-hidden cursor-zoom-in"
                    >
                      <img
                        src={imageUrl}
                        alt={`Phiếu đã chấm của ${matchedRecord.studentName}`}
                        className="w-full h-auto block"
                      />
                    </button>
                  </div>
                ) : (
                  <div className="border border-dashed border-grid-strong bg-subtle p-6 text-center text-xs text-muted">
                    Bài chấm này chưa kèm ảnh chụp phiếu.
                  </div>
                )}

                <div className="pt-3 border-t border-grid flex justify-end">
                  <button
                    type="button"
                    onClick={handleResetLookup}
                    className="h-9 px-3.5 border border-grid-strong bg-canvas hover:bg-subtle font-mono text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 text-secondary hover:text-primary transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Đóng kết quả / Tra cứu người khác
                  </button>
                </div>
              </section>
            ) : (
              !lookupError && (
                <section className="relative border border-grid-strong bg-surface p-10 sm:p-12 text-center space-y-2.5">
                  <CornerCrosshairs />
                  <Lock className="w-6 h-6 text-muted mx-auto" />
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    // ĐIỂM SỐ ĐƯỢC BẢO VỆ
                  </div>
                  <p className="text-sm text-secondary max-w-md mx-auto">
                    Nhập đúng đầy đủ Họ và tên và Mã đề trên tờ bài làm ở biểu
                    mẫu phía trên để xem điểm và ảnh phiếu đã chấm của em.
                  </p>
                </section>
              )
            )}
          </>
        )}
      </main>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && matchedRecord && imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="px-4 py-3 flex items-center justify-between text-white border-b border-white/15 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate">
                {matchedRecord.studentName} — Lớp {matchedRecord.className}
              </div>
              <div className="font-mono text-xs text-white/70">
                Tổng điểm: {matchedRecord.totalScore} đ · Mã đề{" "}
                {matchedRecord.examCode || "---"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="p-2 border border-white/30 text-white hover:bg-white/10"
              aria-label="Đóng phóng to"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-auto p-3 flex items-start justify-center">
            <img
              src={imageUrl}
              alt={`Phiếu đã chấm phóng to của ${matchedRecord.studentName}`}
              className="max-w-full w-auto max-h-none md:max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoreLookupPage;
