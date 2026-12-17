export const lightColors = {
  primary: "#E11D2E",
  primaryDark: "#B3121F",
  background: "#FFFFFF",
  surface: "#F7F7F8",
  text: "#111111",
  textMuted: "#6B7280",
  border: "#E5E7EB",
  success: "#16A34A",
  error: "#B91C1C",
  dark: "#111111",
};

export type Palette = typeof lightColors;

export const darkColors: Palette = {
  primary: "#E11D2E",
  primaryDark: "#B3121F",
  background: "#0B0B0C",
  surface: "#1A1A1D",
  text: "#F5F5F5",
  textMuted: "#9CA3AF",
  border: "#2E2E33",
  success: "#4ADE80",
  error: "#F87171",
  dark: "#F5F5F5",
};

// screens we haven't converted yet keep using this (light)
export const colors = lightColors;