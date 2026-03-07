import type { TokenType } from "./types";

export const TOKEN_COLORS: Record<TokenType, string> = {
  word_start: "bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/30",
  subword: "bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/30",
  punctuation: "bg-orange-500/20 text-orange-700 dark:text-orange-300 border-orange-500/30",
  special: "bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30",
  whitespace: "bg-gray-500/20 text-gray-700 dark:text-gray-300 border-gray-500/30",
  number: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
};

export const TOKEN_DOT_COLORS: Record<TokenType, string> = {
  word_start: "bg-blue-500",
  subword: "bg-purple-500",
  punctuation: "bg-orange-500",
  special: "bg-red-500",
  whitespace: "bg-gray-500",
  number: "bg-emerald-500",
};

export function probabilityColor(p: number): string {
  if (p > 0.7) return "#22C55E";
  if (p > 0.3) return "#EAB308";
  return "#EF4444";
}

export function attentionColor(weight: number): string {
  const r = Math.round(11 + weight * (234 - 11));
  const g = Math.round(15 + weight * (179 - 15));
  const b = Math.round(26 + weight * (8 - 26));
  return `rgb(${r}, ${g}, ${b})`;
}
