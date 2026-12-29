import React from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Code2,
  FileSearch,
  FolderCode,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { PyodideEngineState } from "../../types/ide";
import {
  AtelierBrandGlyph,
  SurfaceSwitcher,
} from "../ui/AtelierPrimitives";

interface TopNavigationBarProps {
  breadcrumb?: string;
  engineState?: PyodideEngineState;
  engineStatusText?: string;
  syncStatus?: string;
  studentProgressText?: string;
  onOpenCheatSheet?: () => void;
}

/** Initial letter of student/teacher name for square stamp badge */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
  if (parts.length === 0) return "?";
  const last = parts[parts.length - 1][0] || "";
  return last.toUpperCase();
}

export const TopNavigationBar: React.FC<TopNavigationBarProps> = () => {
  const { user, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = user?.role === "instructor";
  const isSamplesRoute =
    (location.pathname === "/" || location.pathname.startsWith("/blueprint")) &&
    location.search.includes("tab=samples");
  const isBlueprintRoute =
    (location.pathname === "/" || location.pathname.startsWith("/blueprint")) &&
    !isSamplesRoute;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navItem = (active: boolean) =>
    `h-[52px] px-3.5 inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] border-r border-grid transition-colors relative ${
      active
        ? "bg-subtle text-primary after:content-[''] after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-brand"
        : "text-secondary hover:text-primary hover:bg-subtle"
    }`;

  return (
    <>
      <header
        className="no-print h-[52px] backdrop-blur-[2px] border-b border-grid-strong px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-3 select-none shrink-0 z-30"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--surface-elevated) 92%, transparent)",
        }}
      >
        <div className="flex items-center min-w-0 h-full">
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 text-primary pr-3 sm:pr-4 md:border-r md:border-grid h-full"
            aria-label="CocoCode"
          >
            <AtelierBrandGlyph size="md" />
            <span className="flex flex-col leading-none">
              <span className="font-display font-bold text-[15px] tracking-[-0.02em] uppercase">
                CocoCode
              </span>
              <span className="hidden sm:inline font-mono text-[9.5px] tracking-[0.1em] uppercase text-muted mt-0.5">
                {t("PY10 · ATELIER", "PY10 · ATELIER")}
              </span>
            </span>
          </Link>

          <nav
            className="hidden md:flex items-center h-full"
            aria-label={t("Điều hướng chính", "Main")}
          >
            <Link to="/" className={navItem(isBlueprintRoute)}>
              <span className="text-brand-text text-[10px]">01</span>
              <BookOpen size={14} className="shrink-0" />
              <span>{t("Bài học", "Lessons")}</span>
            </Link>
            <NavLink
              to="/workspace"
              className={({ isActive }) => navItem(isActive)}
            >
              <span className="text-brand-text text-[10px]">02</span>
              <Code2 size={14} className="shrink-0" />
              <span>{t("Luyện code", "Practice")}</span>
            </NavLink>
            <Link to="/?tab=samples" className={navItem(isSamplesRoute)}>
              <span className="text-brand-text text-[10px]">03</span>
              <FolderCode size={14} className="shrink-0" />
              <span>{t("Bài mẫu", "Samples")}</span>
            </Link>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  navItem(isActive || location.pathname.startsWith("/instructor"))
                }
              >
                <span className="text-brand-text text-[10px]">04</span>
                <LayoutDashboard size={14} className="shrink-0" />
                <span>{t("Quản lý lớp", "Teacher")}</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            to="/ai"
            className="h-8 px-2.5 border border-grid-strong bg-surface hover:bg-subtle font-mono text-[10px] font-semibold tracking-wider uppercase inline-flex items-center gap-1 transition-colors shrink-0"
            title={t("Mở AI Study Hub", "Open AI Study Hub")}
          >
            <Sparkles size={13} className="shrink-0 text-brand-text" />
            <span className="hidden sm:inline">AI Hub</span>
          </Link>
          <Link
            to={isAdmin ? "/admin?tab=hk1" : "/tra-cuu"}
            className="h-8 px-2.5 border border-grid-strong bg-surface hover:bg-subtle font-mono text-[10px] font-semibold tracking-wider uppercase inline-flex items-center gap-1 transition-colors shrink-0"
            title={
              isAdmin
                ? t("Xem toàn bộ điểm thi HK1", "View all HK1 exam scores")
                : t("Tra cứu điểm thi HK1", "HK1 exam score lookup")
            }
          >
            <FileSearch size={13} className="shrink-0" />
            <span className="hidden sm:inline">
              {t("Điểm HK1", "HK1 Scores")}
            </span>
          </Link>
          <SurfaceSwitcher />

          <button
            type="button"
            onClick={toggleLanguage}
            title={t("Chuyển ngôn ngữ", "Switch language")}
            className="h-8 px-2 border border-grid-strong bg-surface hover:bg-subtle font-mono text-[10px] font-semibold tracking-wider uppercase inline-flex items-center gap-1 transition-colors"
          >
            <span className={lang === "vi" ? "text-brand-text" : "text-muted"}>
              VI
            </span>
            <span className="text-grid-strong">/</span>
            <span className={lang === "en" ? "text-brand-text" : "text-muted"}>
              EN
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2 pl-2 border-l border-grid">
              <span
                className={`w-8 h-8 border border-grid-strong grid place-items-center font-mono text-xs font-bold shrink-0 ${
                  isAdmin
                    ? "bg-warn-soft text-warn border-warn"
                    : "bg-primary text-ink-inverse"
                }`}
                aria-hidden="true"
              >
                {initialsOf(user.displayName)}
              </span>
              <span className="hidden sm:flex flex-col leading-tight max-w-[160px] min-w-0">
                <span className="text-xs font-semibold text-primary truncate">
                  {user.displayName}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted truncate">
                  {isAdmin
                    ? t("Giáo viên", "Teacher")
                    : `${t("Lớp", "Class")} ${user.className || "—"}`}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                title={t("Đăng xuất", "Log out")}
                aria-label={t("Đăng xuất", "Log out")}
                className="h-8 w-8 border border-grid hover:border-grid-strong hover:bg-subtle text-secondary hover:text-primary grid place-items-center transition-colors shrink-0"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              {t("Đăng nhập", "Log in")}
            </Link>
          )}
        </div>
      </header>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label={t("Điều hướng di động", "Mobile navigation")}
        className="no-print fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-grid-strong safe-pb md:hidden"
      >
        <div
          className={`grid divide-x divide-grid ${
            isAdmin ? "grid-cols-4" : "grid-cols-3"
          }`}
        >
          <Link
            to="/"
            className={`flex flex-col items-center justify-center gap-0.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors relative ${
              isBlueprintRoute
                ? "text-primary bg-subtle before:content-[''] before:absolute before:top-0 before:inset-x-0 before:h-[2px] before:bg-brand"
                : "text-secondary hover:text-primary"
            }`}
          >
            <BookOpen size={16} className="shrink-0" />
            <span>{t("Bài học", "Lessons")}</span>
          </Link>
          <NavLink
            to="/workspace"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors relative ${
                isActive
                  ? "text-primary bg-subtle before:content-[''] before:absolute before:top-0 before:inset-x-0 before:h-[2px] before:bg-brand"
                  : "text-secondary hover:text-primary"
              }`
            }
          >
            <Code2 size={16} className="shrink-0" />
            <span>{t("Luyện code", "Practice")}</span>
          </NavLink>
          <Link
            to="/?tab=samples"
            className={`flex flex-col items-center justify-center gap-0.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors relative ${
              isSamplesRoute
                ? "text-primary bg-subtle before:content-[''] before:absolute before:top-0 before:inset-x-0 before:h-[2px] before:bg-brand"
                : "text-secondary hover:text-primary"
            }`}
          >
            <FolderCode size={16} className="shrink-0" />
            <span>{t("Bài mẫu", "Samples")}</span>
          </Link>
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors relative ${
                  isActive || location.pathname.startsWith("/instructor")
                    ? "text-primary bg-subtle before:content-[''] before:absolute before:top-0 before:inset-x-0 before:h-[2px] before:bg-brand"
                    : "text-secondary hover:text-primary"
                }`
              }
            >
              <LayoutDashboard size={16} className="shrink-0" />
              <span>{t("Quản lý", "Admin")}</span>
            </NavLink>
          )}
        </div>
      </nav>
    </>
  );
};
