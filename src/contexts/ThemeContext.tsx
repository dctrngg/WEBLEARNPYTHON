import React, { createContext, useContext, useEffect, useState } from "react";

export type AtelierSurface = "warm-cream" | "klein-chalk" | "dark-matte";
export type ThemeMode = "dark" | "light";

export const ATELIER_SURFACES: {
  id: AtelierSurface;
  code: string;
  labelVi: string;
  labelEn: string;
  swatchBg: string;
  swatchAccent: string;
}[] = [
  {
    id: "warm-cream",
    code: "CREAM",
    labelVi: "Warm Cream",
    labelEn: "Warm Cream",
    swatchBg: "#F3EFE6",
    swatchAccent: "#E5411A",
  },
  {
    id: "klein-chalk",
    code: "KLEIN",
    labelVi: "Klein Chalk",
    labelEn: "Klein Chalk",
    swatchBg: "#F2F1EC",
    swatchAccent: "#0038FF",
  },
  {
    id: "dark-matte",
    code: "MATTE",
    labelVi: "Dark Matte",
    labelEn: "Dark Matte",
    swatchBg: "#121210",
    swatchAccent: "#E5411A",
  },
];

interface ThemeContextValue {
  surface: AtelierSurface;
  setSurface: (next: AtelierSurface) => void;
  cycleSurface: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  surface: "warm-cream",
  setSurface: () => {},
  cycleSurface: () => {},
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

const SURFACE_STORAGE_KEY = "atelier_py_surface";
const LEGACY_THEME_STORAGE_KEY = "chroma_py_theme_mode";

const SURFACE_THEME_COLOR: Record<AtelierSurface, string> = {
  "warm-cream": "#F3EFE6",
  "klein-chalk": "#F2F1EC",
  "dark-matte": "#121210",
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [surface, setSurfaceState] = useState<AtelierSurface>(() => {
    try {
      const saved = localStorage.getItem(SURFACE_STORAGE_KEY);
      if (saved === "warm-cream" || saved === "klein-chalk" || saved === "dark-matte") {
        return saved;
      }
      const legacy = localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
      if (legacy === "dark") return "dark-matte";
    } catch {}
    return "warm-cream";
  });

  const theme: ThemeMode = surface === "dark-matte" ? "dark" : "light";

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-surface", surface);
    if (surface === "dark-matte") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", SURFACE_THEME_COLOR[surface]);
    }

    try {
      localStorage.setItem(SURFACE_STORAGE_KEY, surface);
      localStorage.setItem(LEGACY_THEME_STORAGE_KEY, theme);
    } catch {}
  }, [surface, theme]);

  const setSurface = (next: AtelierSurface) => {
    setSurfaceState(next);
  };

  const cycleSurface = () => {
    setSurfaceState((prev) => {
      if (prev === "warm-cream") return "klein-chalk";
      if (prev === "klein-chalk") return "dark-matte";
      return "warm-cream";
    });
  };

  const toggleTheme = () => {
    setSurfaceState((prev) => (prev === "dark-matte" ? "warm-cream" : "dark-matte"));
  };

  const setTheme = (mode: ThemeMode) => {
    setSurfaceState(mode === "dark" ? "dark-matte" : "warm-cream");
  };

  return (
    <ThemeContext.Provider
      value={{ surface, setSurface, cycleSurface, theme, toggleTheme, setTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

