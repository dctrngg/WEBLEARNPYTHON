import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { GRADE_10_CLASSES } from "../services/seedData";
import {
  preloadPyodide,
  subscribePyodidePreload,
  PyodidePreloadStatus,
} from "../services/pyodidePreloader";
import {
  AtelierBrandGlyph,
  CornerCrosshairs,
  CuttingMatBackdrop,
  CuttingMatFrame,
  SurfaceSwitcher,
} from "../components/ui/AtelierPrimitives";

export const LoginPage: React.FC = () => {
  const { loginStudent, registerStudent } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedClass, setSelectedClass] = useState(GRADE_10_CLASSES[0]);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pyodideStatus, setPyodideStatus] = useState<PyodidePreloadStatus>({
    state: "idle",
    progress: 0,
    message: "",
  });

  useEffect(() => {
    preloadPyodide();
    return subscribePyodidePreload((st) => setPyodideStatus(st));
  }, []);

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        const profile = await loginStudent(username, password);
        navigate(profile.role === "instructor" ? "/admin" : "/");
      } else {
        await registerStudent(username, fullName, selectedClass, password);
        navigate("/");
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : t("Có lỗi xảy ra, vui lòng thử lại.", "Something went wrong.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const features = [
    {
      index: "01",
      icon: BookOpen,
      title: t("10 chuyên đề lý thuyết", "10 theory modules"),
      desc: t(
        "Tóm tắt kiến thức Bài 16 → 31 SGK Tin học 10, kèm câu hỏi ôn tập.",
        "Lessons 16 → 31 with review quizzes."
      ),
    },
    {
      index: "02",
      icon: Code2,
      title: t("Viết & chạy Python trên trình duyệt", "Browser Python IDE"),
      desc: t(
        "Không cần cài đặt. Có gợi ý lệnh và chạy từng bước để xem biến thay đổi.",
        "No install needed. Autocomplete and step-by-step tracing."
      ),
    },
    {
      index: "03",
      icon: CheckCircle2,
      title: t("Chấm bài tự động", "Instant auto-grading"),
      desc: t(
        "Biết ngay đúng/sai từng test và gợi ý nguyên nhân khi làm sai.",
        "See per-test results and hints when something is wrong."
      ),
    },
  ];

  const runtimeReady = pyodideStatus.state === "ready";
  const runtimeError = pyodideStatus.state === "error";

  return (
    <div className="relative min-h-screen text-primary flex flex-col">
      <CuttingMatBackdrop stamp="ATELIER · COCOCODE · AUTH · 12×7" />

      {/* Top 52px Atelier Bar */}
      <header
        className="relative z-20 h-[52px] backdrop-blur-[2px] border-b border-grid-strong px-3 sm:px-6 flex items-center justify-between gap-2 shrink-0"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
        }}
      >
        <div className="flex items-center gap-2 shrink-0">
          <AtelierBrandGlyph size="md" />
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-[14px] sm:text-[15px] tracking-[-0.02em] uppercase">
              CocoCode
            </span>
            <span className="hidden sm:block font-mono text-[9.5px] tracking-[0.1em] uppercase text-muted mt-0.5">
              PY10 · ATELIER
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Link
            to="/ai"
            className="h-8 px-2 sm:px-2.5 border border-grid-strong bg-surface hover:bg-subtle font-mono text-[10px] font-semibold tracking-wider uppercase inline-flex items-center gap-1 transition-colors shrink-0"
            title="Mở AI Study Hub (không cần đăng nhập)"
          >
            <Sparkles size={12} className="shrink-0 text-brand-text" />
            <span className="sm:hidden">AI</span>
            <span className="hidden sm:inline">AI Hub</span>
          </Link>
          <Link
            to="/tra-cuu"
            className="h-8 px-2 sm:px-2.5 border border-grid-strong bg-brand text-accent-contrast hover:opacity-90 font-mono text-[10px] font-semibold tracking-wider uppercase inline-flex items-center gap-1 transition-opacity shrink-0"
          >
            <span className="sm:hidden">HK1</span>
            <span className="hidden sm:inline">Tra cứu HK1</span>
          </Link>
          <SurfaceSwitcher />
          <button
            type="button"
            onClick={toggleLanguage}
            className="h-8 px-2 border border-grid-strong bg-surface hover:bg-subtle font-mono text-[10px] font-semibold tracking-wider uppercase inline-flex items-center gap-1 transition-colors"
            title={t("Chuyển ngôn ngữ", "Switch language")}
          >
            <span className={lang === "vi" ? "text-brand-text" : "text-muted"}>
              VI
            </span>
            <span className="text-grid-strong">/</span>
            <span className={lang === "en" ? "text-brand-text" : "text-muted"}>
              EN
            </span>
          </button>
        </div>
      </header>

      {/* Main Split Grid */}
      <main className="relative z-10 flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Calibrated 12×7 Cutting Mat Hero Frame */}
        <section className="order-2 lg:order-1 lg:col-span-7 min-w-0">
          <CuttingMatFrame
            stamp="ATELIER · COCOCODE · TIN HOC 10 · 12×7"
            telemetryLabel={t(
              "TIN HỌC 10 · PYTHON WASM STUDIO",
              "GRADE 10 · PYTHON WASM STUDIO"
            )}
          >
            <div className="eyebrow mb-4">
              <span className="eyebrow-dot" />
              <span>{t("Tin học 10 · Lập trình Python", "Grade 10 · Python")}</span>
            </div>

            <h1 className="text-hero text-primary mb-4">
              {t("Học Python dễ hiểu,", "Learn Python clearly,")}
              <br />
              <span className="text-brand-text">
                {t("thực hành mỗi ngày.", "practice every day.")}
              </span>
            </h1>

            <p className="text-body text-secondary max-w-xl mb-6">
              {t(
                "Nền tảng học tập bám sát SGK Tin học 10: đọc lý thuyết, làm trắc nghiệm và luyện code với bộ chấm điểm tự động ngay trên trình duyệt.",
                "A platform aligned with the Grade 10 textbook: read theory, take quizzes and practice code with automatic grading right in the browser."
              )}
            </p>

            {/* Exposed 1px Hairline Feature Grid */}
            <ul
              className="border-t border-l border-grid-strong"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--surface-elevated) 94%, transparent)",
              }}
            >
              {features.map(({ index, icon: Icon, title, desc }) => (
                <li
                  key={index}
                  className="flex items-start gap-3.5 p-3.5 sm:p-4 border-r border-b border-grid-strong"
                >
                  <div className="flex items-center gap-2 shrink-0 pt-0.5">
                    <span className="font-mono text-[11px] font-bold text-brand-text">
                      {index}
                    </span>
                    <span className="w-8 h-8 border border-grid-strong bg-subtle grid place-items-center text-primary shrink-0">
                      <Icon size={15} />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-primary text-[15px] leading-snug">
                      {title}
                    </p>
                    <p className="text-xs sm:text-sm text-secondary mt-0.5 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CuttingMatFrame>
        </section>

        {/* Right: Architectural Auth Panel */}
        <section
          className="order-1 lg:order-2 lg:col-span-5 min-w-0 relative card border-t-primary backdrop-blur-[2px] p-5 sm:p-7 w-full max-w-md mx-auto lg:max-w-none"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--surface-elevated) 94%, transparent)",
          }}
        >
          <CornerCrosshairs />

          <div className="eyebrow mb-4">
            <span className="eyebrow-dot" />
            <span>{t("00 // Cổng xác thực", "00 // Authentication")}</span>
          </div>

          <div className="segmented mb-5" role="tablist">
            {(["login", "register"] as const).map((m, idx) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`segmented-item flex-1 h-9 text-xs font-semibold text-secondary ${
                  idx > 0 ? "border-l border-grid-strong" : ""
                }`}
              >
                {m === "login"
                  ? t("01 Đăng nhập", "01 Log in")
                  : t("02 Tạo tài khoản", "02 Sign up")}
              </button>
            ))}
          </div>

          <h2 className="text-h2 text-primary mb-1">
            {mode === "login"
              ? t("Chào mừng trở lại", "Welcome back")
              : t("Tạo tài khoản học sinh", "Create a student account")}
          </h2>
          <p className="text-sm text-secondary mb-5">
            {mode === "login"
              ? t(
                  "Đăng nhập bằng tên đăng nhập và mật khẩu của em.",
                  "Log in with your username and password."
                )
              : t(
                  "Chỉ mất 30 giây để bắt đầu học và lưu tiến độ.",
                  "Takes 30 seconds to get started and sync progress."
                )}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 border border-danger bg-danger-soft text-danger text-sm"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-username"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary mb-1.5"
              >
                {t("Tên đăng nhập", "Username")}
              </label>
              <input
                id="login-username"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t("VD: an10a7", "e.g. an10a7")}
                className="input w-full"
              />
              {mode === "register" && (
                <p className="font-mono text-[11px] text-muted mt-1.5">
                  {t(
                    "Viết liền, không dấu, ít nhất 3 ký tự.",
                    "No spaces or accents, at least 3 characters."
                  )}
                </p>
              )}
            </div>

            {mode === "register" && (
              <>
                <div>
                  <label
                    htmlFor="login-fullname"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary mb-1.5"
                  >
                    {t("Họ và tên", "Full name")}
                  </label>
                  <input
                    id="login-fullname"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("VD: Nguyễn Minh An", "e.g. Nguyen Minh An")}
                    className="input w-full"
                  />
                </div>

                <fieldset>
                  <legend className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary mb-1.5">
                    {t("Lớp của em", "Your class")}
                  </legend>
                  <div className="grid grid-cols-3 sm:grid-cols-4 border-t border-l border-grid-strong">
                    {GRADE_10_CLASSES.map((cls) => {
                      const active = selectedClass === cls;
                      return (
                        <button
                          key={cls}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedClass(cls)}
                          className={`h-9 px-2 font-mono text-xs font-semibold border-r border-b border-grid-strong transition-colors ${
                            active
                              ? "bg-primary text-ink-inverse"
                              : "bg-surface text-secondary hover:text-primary hover:bg-subtle"
                          }`}
                        >
                          {cls}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </>
            )}

            <div>
              <label
                htmlFor="login-password"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary mb-1.5"
              >
                {t("Mật khẩu", "Password")}
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={4}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("Ít nhất 4 ký tự", "At least 4 characters")}
                  className="input w-full pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-0 top-0 h-10 w-10 border-l border-grid grid place-items-center text-muted hover:text-primary hover:bg-subtle transition-colors"
                  aria-label={
                    showPassword
                      ? t("Ẩn mật khẩu", "Hide password")
                      : t("Hiện mật khẩu", "Show password")
                  }
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full h-11 text-xs"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              {submitting
                ? t("Đang xử lý...", "Please wait...")
                : mode === "login"
                ? t("Đăng nhập", "Log in")
                : t("Tạo tài khoản và vào học", "Create account")}
            </button>

            <p className="text-xs text-secondary text-center pt-1">
              {mode === "login"
                ? t("Chưa có tài khoản?", "No account yet?")
                : t("Đã có tài khoản?", "Already have an account?")}{" "}
              <button
                type="button"
                onClick={() => switchMode(mode === "login" ? "register" : "login")}
                className="font-mono font-semibold uppercase tracking-wider text-brand-text hover:underline"
              >
                {mode === "login"
                  ? t("Tạo tài khoản mới", "Sign up")
                  : t("Đăng nhập", "Log in")}
              </button>
            </p>
          </form>

          {/* Calibrated Runtime Status Telemetry */}
          <div
            className={`mt-6 pt-3.5 border-t border-grid flex items-center gap-2 font-mono text-[11px] ${
              runtimeError ? "text-danger" : "text-muted"
            }`}
          >
            {runtimeReady ? (
              <CheckCircle2 size={13} className="text-success shrink-0" />
            ) : runtimeError ? (
              <AlertCircle size={13} className="text-danger shrink-0" />
            ) : (
              <Loader2 size={13} className="animate-spin text-warn shrink-0" />
            )}
            <span className="flex-1 min-w-0 truncate">
              {runtimeReady
                ? t("PYODIDE WASM · SẴN SÀNG", "PYODIDE WASM · READY")
                : runtimeError
                ? t(
                    "LỖI TẢI PYODIDE (KIỂM TRA MẠNG)",
                    "PYODIDE LOAD ERROR (CHECK NETWORK)"
                  )
                : t("ĐANG NẠP PYODIDE WASM…", "WARMING PYODIDE WASM…")}
            </span>
            {runtimeError ? (
              <button
                type="button"
                onClick={() => preloadPyodide()}
                className="inline-flex items-center gap-1 px-2 py-1 border border-danger bg-danger-soft text-danger font-semibold hover:bg-danger hover:text-white transition-colors shrink-0"
              >
                <RotateCcw size={11} />
                <span>{t("Thử lại", "Retry")}</span>
              </button>
            ) : (
              !runtimeReady && (
                <span className="tabular-nums shrink-0">
                  {pyodideStatus.progress}%
                </span>
              )
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-grid bg-surface py-3 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        <span>
          COCOCODE · {t("HỌC LẬP TRÌNH PYTHON TIN HỌC 10", "PYTHON FOR GRADE 10")}
        </span>
        <span>ATELIER SWISS GRID // ZERO-RADIUS</span>
      </footer>
    </div>
  );
};
