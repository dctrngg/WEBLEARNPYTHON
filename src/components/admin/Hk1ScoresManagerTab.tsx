import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  FileSearch,
  Maximize2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { CornerCrosshairs } from "../ui/AtelierPrimitives";
import type {
  LookupManifest,
  LookupRecord,
} from "../../pages/ScoreLookupPage";

type SortMode = "STT_ASC" | "SCORE_DESC" | "SCORE_ASC" | "NAME_ASC";

function normalizeVietnamese(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ");
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const s = value == null ? "" : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export const Hk1ScoresManagerTab: React.FC = () => {
  const [manifest, setManifest] = useState<LookupManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedClass, setSelectedClass] = useState("ALL");
  const [selectedExamCode, setSelectedExamCode] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("STT_ASC");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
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

  const examCodeOptions = useMemo(() => {
    if (!manifest) return [];
    const set = new Set<string>();
    manifest.records.forEach((r) => {
      const c = (r.examCode || "").trim();
      if (c) set.add(c);
    });
    return Array.from(set).sort((a, b) =>
      a.localeCompare(b, "vi", { numeric: true })
    );
  }, [manifest]);

  const filteredRecords = useMemo(() => {
    if (!manifest) return [];
    const qNorm = normalizeVietnamese(searchQuery);
    const tokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];

    const filtered = manifest.records.filter((r) => {
      if (selectedClass !== "ALL" && r.className !== selectedClass) {
        return false;
      }
      if (
        selectedExamCode !== "ALL" &&
        (r.examCode || "").trim() !== selectedExamCode
      ) {
        return false;
      }
      if (tokens.length === 0) return true;
      const haystack = normalizeVietnamese(
        `${r.studentName} ${r.sbd} ${r.stt ?? ""} ${r.studentCode} ${r.examCode}`
      );
      return tokens.every((tk) => haystack.includes(tk));
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "SCORE_DESC") {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        return a.studentName.localeCompare(b.studentName, "vi");
      }
      if (sortMode === "SCORE_ASC") {
        if (a.totalScore !== b.totalScore) return a.totalScore - b.totalScore;
        return a.studentName.localeCompare(b.studentName, "vi");
      }
      if (sortMode === "NAME_ASC") {
        return a.studentName.localeCompare(b.studentName, "vi");
      }
      // STT_ASC (group by class then STT)
      const clsCmp = a.className.localeCompare(b.className, "vi", {
        numeric: true,
      });
      if (clsCmp !== 0) return clsCmp;
      return (a.stt ?? 9999) - (b.stt ?? 9999);
    });
  }, [manifest, selectedClass, selectedExamCode, searchQuery, sortMode]);

  useEffect(() => {
    if (filteredRecords.length === 0) {
      setSelectedRecordId(null);
      return;
    }
    if (
      !selectedRecordId ||
      !filteredRecords.some((r) => r.id === selectedRecordId)
    ) {
      setSelectedRecordId(filteredRecords[0].id);
    }
  }, [filteredRecords, selectedRecordId]);

  const activeRecord: LookupRecord | null = useMemo(
    () => filteredRecords.find((r) => r.id === selectedRecordId) || null,
    [filteredRecords, selectedRecordId]
  );

  const stats = useMemo(() => {
    const n = filteredRecords.length;
    if (n === 0) {
      return { avg: 0, passCount: 0, passRate: 0, highCount: 0, maxScore: 0 };
    }
    let sum = 0;
    let passCount = 0;
    let highCount = 0;
    let maxScore = -1;
    for (const r of filteredRecords) {
      sum += r.totalScore;
      if (r.totalScore >= 5) passCount++;
      if (r.totalScore >= 8) highCount++;
      if (r.totalScore > maxScore) maxScore = r.totalScore;
    }
    return {
      avg: Math.round((sum / n) * 100) / 100,
      passCount,
      passRate: Math.round((passCount / n) * 100),
      highCount,
      maxScore,
    };
  }, [filteredRecords]);

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) return;
    const headers = [
      "Lớp",
      "STT",
      "Mã HS",
      "Họ và tên",
      "Mã đề",
      "Phần I (câu đúng)",
      "Điểm Phần I",
      "Điểm Phần II",
      "Tổng điểm",
    ];
    const rows = filteredRecords.map((r) =>
      [
        r.className,
        r.stt ?? "",
        r.studentCode || "",
        r.studentName || "",
        r.examCode || "",
        `${r.part1CorrectCount}/${r.part1Count}`,
        r.part1Score,
        r.part2Score,
        r.totalScore,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const suffix = selectedClass === "ALL" ? "tat-ca-lop" : `lop-${selectedClass}`;
    link.download = `diem-hk1-${suffix}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const imageUrl = activeRecord?.imageFile
    ? `${baseUrl}tra-cuu-hk1/${activeRecord.imageFile}`
    : "";

  if (loading) {
    return (
      <div className="relative border border-grid-strong bg-surface p-10 text-center font-mono text-xs text-secondary uppercase tracking-wider">
        <CornerCrosshairs />
        Đang tải toàn bộ bảng điểm thi HK1...
      </div>
    );
  }

  if (!manifest) {
    return (
      <section className="relative border border-grid-strong bg-surface p-6 sm:p-8 space-y-4">
        <CornerCrosshairs />
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          <span>Chưa nạp gói dữ liệu HK1</span>
        </div>
        <h2 className="font-display text-xl font-bold tracking-tight">
          Chưa tìm thấy dữ liệu bài chấm HK1
        </h2>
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
          className="btn btn-primary btn-sm inline-flex items-center gap-2"
        >
          <RefreshCw size={14} />
          <span>Thử tải lại</span>
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-4 space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Bài đang hiển thị
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-primary">
            {filteredRecords.length}
            <span className="text-xs font-mono font-normal text-muted ml-1">
              / {manifest.totalRecords}
            </span>
          </div>
        </div>
        <div className="card p-4 space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Điểm trung bình
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-brand-text">
            {stats.avg}
          </div>
        </div>
        <div className="card p-4 space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Đạt từ 5.0 trở lên
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-success">
            {stats.passRate}%
            <span className="text-xs font-mono font-normal text-muted ml-1.5">
              ({stats.passCount} bài)
            </span>
          </div>
        </div>
        <div className="card p-4 space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Giỏi (≥8.0) / Cao nhất
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-primary">
            {stats.highCount}
            <span className="text-xs font-mono font-normal text-muted ml-1.5">
              · Max {stats.maxScore}đ
            </span>
          </div>
        </div>
      </div>

      {/* Header & Filter Toolbar */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-primary">
              {manifest.examName} — Chế độ Giáo viên (Xem toàn bộ)
            </h2>
            <p className="text-xs text-muted">
              {classOptions.length} lớp · {manifest.totalRecords} bài ·{" "}
              {manifest.totalImages} ảnh phiếu · Không cần nhập mã đề
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadManifest()}
              className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
            >
              <RefreshCw size={14} />
              <span>Làm mới</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRecords.length === 0}
              className="btn btn-primary btn-sm inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <Download size={14} />
              <span>Xuất CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-3 border-t border-grid">
          <div className="lg:col-span-3">
            <label
              htmlFor="hk1-admin-class"
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary mb-1"
            >
              Lọc theo lớp
            </label>
            <select
              id="hk1-admin-class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="input h-9 text-xs w-full"
            >
              <option value="ALL">
                Tất cả lớp ({manifest.totalRecords} bài)
              </option>
              {classOptions.map((cls) => {
                const count = manifest.records.filter(
                  (r) => r.className === cls
                ).length;
                return (
                  <option key={cls} value={cls}>
                    Lớp {cls} ({count} bài)
                  </option>
                );
              })}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="hk1-admin-code"
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary mb-1"
            >
              Mã đề
            </label>
            <select
              id="hk1-admin-code"
              value={selectedExamCode}
              onChange={(e) => setSelectedExamCode(e.target.value)}
              className="input h-9 text-xs w-full font-mono"
            >
              <option value="ALL">Tất cả ({examCodeOptions.length})</option>
              {examCodeOptions.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="hk1-admin-search"
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary mb-1"
            >
              Tìm kiếm nhanh
            </label>
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
              />
              <input
                id="hk1-admin-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tên học sinh, STT, mã HS, mã đề..."
                className="input h-9 pl-9 pr-8 text-xs w-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="hk1-admin-sort"
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary mb-1"
            >
              Sắp xếp
            </label>
            <select
              id="hk1-admin-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="input h-9 text-xs w-full"
            >
              <option value="STT_ASC">Lớp & STT tăng dần</option>
              <option value="SCORE_DESC">Điểm cao → thấp</option>
              <option value="SCORE_ASC">Điểm thấp → cao</option>
              <option value="NAME_ASC">Họ tên A → Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Master-Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left List */}
        <section className="lg:col-span-5 border border-grid-strong bg-surface">
          <div className="px-4 py-2.5 border-b border-grid-strong bg-subtle font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-secondary flex items-center justify-between">
            <span>Danh sách bài thi</span>
            <span>{filteredRecords.length}</span>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <FileSearch className="w-7 h-7 text-muted mx-auto" />
              <p className="text-sm font-medium text-secondary">
                Không có học sinh nào khớp bộ lọc.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedClass("ALL");
                  setSelectedExamCode("ALL");
                  setSearchQuery("");
                }}
                className="text-xs underline text-brand-text hover:opacity-80"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="max-h-[600px] overflow-y-auto divide-y divide-grid">
              {filteredRecords.map((rec) => {
                const active = activeRecord?.id === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedRecordId(rec.id)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? "bg-primary text-ink-inverse"
                        : "hover:bg-subtle text-primary"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">
                        {rec.studentName || `STT ${rec.sbd || "--"}`}
                      </div>
                      <div
                        className={`font-mono text-[11px] mt-0.5 flex flex-wrap gap-x-2 ${
                          active ? "opacity-80" : "text-muted"
                        }`}
                      >
                        <span>Lớp {rec.className}</span>
                        <span>
                          STT{" "}
                          {rec.stt !== null
                            ? String(rec.stt).padStart(2, "0")
                            : "--"}
                        </span>
                        <span>Mã {rec.examCode || "---"}</span>
                      </div>
                    </div>
                    <div
                      className={`font-mono text-base font-bold px-2.5 py-1 border shrink-0 ${
                        active
                          ? "border-grid-strong text-ink-inverse"
                          : "border-grid-strong text-brand-text bg-canvas"
                      }`}
                    >
                      {rec.totalScore}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Detail Panel */}
        <section className="lg:col-span-7 relative border border-grid-strong bg-surface p-5 sm:p-6">
          <CornerCrosshairs />
          {!activeRecord ? (
            <div className="py-16 text-center space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                // CHƯA CHỌN BÀI
              </div>
              <p className="text-sm text-secondary">
                Chọn một học sinh ở danh sách bên trái để xem chi tiết điểm và
                ảnh phiếu đã chấm.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-grid pb-4">
                <div className="space-y-1 min-w-0">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-text">
                    LỚP {activeRecord.className} · STT{" "}
                    {activeRecord.stt !== null
                      ? String(activeRecord.stt).padStart(2, "0")
                      : "--"}{" "}
                    · MÃ ĐỀ {activeRecord.examCode || "---"}
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-tight break-words">
                    {activeRecord.studentName || "Chưa có tên học sinh"}
                  </h3>
                  {activeRecord.studentCode && (
                    <div className="font-mono text-xs text-muted">
                      Mã HS: {activeRecord.studentCode}
                    </div>
                  )}
                </div>

                <div className="border border-grid-strong bg-primary text-ink-inverse px-4 py-2.5 text-center shrink-0">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] opacity-75">
                    Tổng điểm
                  </div>
                  <div className="font-display text-3xl font-bold leading-none mt-1">
                    {activeRecord.totalScore}
                    <span className="text-sm font-normal opacity-75"> / 10</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="border border-grid bg-subtle p-3">
                  <div className="font-mono text-[10px] uppercase text-muted">
                    Phần I ({activeRecord.part1CorrectCount}/
                    {activeRecord.part1Count})
                  </div>
                  <div className="font-mono text-lg font-bold mt-1">
                    {activeRecord.part1Score} đ
                  </div>
                </div>
                <div className="border border-grid bg-subtle p-3">
                  <div className="font-mono text-[10px] uppercase text-muted">
                    Phần II (Đ/S)
                  </div>
                  <div className="font-mono text-lg font-bold mt-1">
                    {activeRecord.part2Score} đ
                  </div>
                </div>
                <div className="border border-grid bg-subtle p-3">
                  <div className="font-mono text-[10px] uppercase text-muted">
                    Mã đề
                  </div>
                  <div className="font-mono text-lg font-bold mt-1">
                    {activeRecord.examCode || "---"}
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
                      alt={`Phiếu đã chấm của ${activeRecord.studentName}`}
                      className="w-full h-auto block"
                    />
                  </button>
                </div>
              ) : (
                <div className="border border-dashed border-grid-strong bg-subtle p-6 text-center text-xs text-muted">
                  Bài chấm này chưa kèm ảnh chụp phiếu.
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && activeRecord && imageUrl && (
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
                {activeRecord.studentName} — Lớp {activeRecord.className}
              </div>
              <div className="font-mono text-xs text-white/70">
                Tổng điểm: {activeRecord.totalScore} đ · Mã đề{" "}
                {activeRecord.examCode || "---"}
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
              alt={`Phiếu đã chấm phóng to của ${activeRecord.studentName}`}
              className="max-w-full w-auto max-h-none md:max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};
