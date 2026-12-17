import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Palette, darkColors, lightColors } from "../constants/theme";
import { getItem, saveItem } from "../utils/storage";

type Mode = "light" | "dark";

type ThemeValue = {
  mode: Mode;
  colors: Palette;
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeValue>({
  mode: "light",
  colors: lightColors,
  isDark: false,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    getItem("theme_mode").then((saved) => {
      if (saved === "dark" || saved === "light") setMode(saved);
    });
  }, []);

  const toggleTheme = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setMode(next);
    saveItem("theme_mode", next);
  };

  const value: ThemeValue = {
    mode,
    colors: mode === "dark" ? darkColors : lightColors,
    isDark: mode === "dark",
    toggleTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// builds a screen's styles from the current palette
export function useThemedStyles<T>(factory: (c: Palette) => T): T {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [colors]);
}