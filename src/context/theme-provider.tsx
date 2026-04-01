
"use client"

import * as React from "react"
import type { Locale } from "@/lib/translations";

type Theme = "dark" | "light" | "system"

type ColorSettings = {
    primary: string;
    background: string;
    accent: string;
    buttonGradientStart: string;
    buttonGradientEnd: string;
}

type CustomColors = {
    light: ColorSettings;
    dark: ColorSettings;
}

const defaultColors: CustomColors = {
    light: { 
        primary: "330 80% 55%", 
        background: "240 5% 96%", 
        accent: "262 80% 95%",
        buttonGradientStart: "330 80% 55%",
        buttonGradientEnd: "262 84% 57%"
    },
    dark: { 
        primary: "330 80% 65%", 
        background: "240 10% 3.9%", 
        accent: "262 80% 15%",
        buttonGradientStart: "330 80% 65%",
        buttonGradientEnd: "262 84% 67%"
    },
};

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  defaultLocale?: Locale
  storageKey?: string
  localeStorageKey?: string
  fontStorageKey?: string
  attribute?: "class" | `data-${string}`
  enableSystem?: boolean
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  locale: Locale
  setLocale: (locale: Locale) => void
  font: string
  setFont: (font: string) => void
  customColors: CustomColors
  setCustomColors: (colors: CustomColors) => void
  resetToDefaultTheme: () => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
  locale: "es",
  setLocale: () => null,
  font: "font-inter",
  setFont: () => null,
  customColors: defaultColors,
  setCustomColors: () => null,
  resetToDefaultTheme: () => null,
}

const ThemeProviderContext = React.createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultLocale = "es",
  storageKey = "synergy-ui-theme",
  localeStorageKey = "synergy-ui-locale",
  fontStorageKey = "synergy-ui-font",
  attribute = "class",
  enableSystem = true,
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = React.useState<Theme>(() => {
    if (typeof window === 'undefined') return defaultTheme
    return (localStorage.getItem(storageKey) as Theme) || defaultTheme
  })
  const [font, setFontState] = React.useState<string>(() => {
    if (typeof window === 'undefined') return "font-inter"
    return localStorage.getItem(fontStorageKey) || "font-inter"
  })
  const [locale, setLocaleState] = React.useState<Locale>(() => {
    if (typeof window === 'undefined') return defaultLocale
    return (localStorage.getItem(localeStorageKey) as Locale) || defaultLocale
  })


  const [customColors, setCustomColorsState] = React.useState<CustomColors | null>(() => {
     if (typeof window === 'undefined') return null;
     const storedColors = localStorage.getItem("synergy-custom-colors");
     return storedColors ? JSON.parse(storedColors) : null;
  })

  React.useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove("light", "dark");

    let effectiveTheme = theme;
    if (theme === "system") {
      effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }

    root.classList.add(effectiveTheme);

    const colorsToApply = customColors?.[effectiveTheme as keyof CustomColors] || defaultColors[effectiveTheme as keyof typeof defaultColors];
    
    root.style.setProperty('--primary', colorsToApply.primary);
    root.style.setProperty('--background', colorsToApply.background);
    root.style.setProperty('--accent', colorsToApply.accent);
    root.style.setProperty('--button-gradient-start', colorsToApply.buttonGradientStart);
    root.style.setProperty('--button-gradient-end', colorsToApply.buttonGradientEnd);

  }, [theme, customColors]);
  
  const setFont = (font: string) => {
      localStorage.setItem(fontStorageKey, font);
      setFontState(font);
  };
  
  const setLocale = (locale: Locale) => {
      localStorage.setItem(localeStorageKey, locale);
      setLocaleState(locale);
  }

  const setCustomColors = (colors: CustomColors) => {
    localStorage.setItem("synergy-custom-colors", JSON.stringify(colors));
    setCustomColorsState(colors);
  };
  
  const resetToDefaultTheme = () => {
    localStorage.removeItem("synergy-custom-colors");
    localStorage.removeItem(fontStorageKey);
    localStorage.removeItem(localeStorageKey);
    setCustomColorsState(null);
    setFontState("font-inter");
    setLocaleState("es");
  };

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme)
      setTheme(theme)
    },
    locale,
    setLocale,
    font,
    setFont,
    customColors: customColors || defaultColors,
    setCustomColors,
    resetToDefaultTheme
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = React.useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
