import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}
export function formatDuration(seconds = 0) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0 min";
  const mins = Math.round(seconds / 60);
  return mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)}h ${mins % 60}m`;
}
export function initials(name?: string) { return (name || "RYU").split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join(""); }