import { clsx, type ClassValue } from "clsx";
import type { Party } from "./types";

export function cn(...args: ClassValue[]): string {
  return clsx(args);
}

export function partyColor(p: Party): string {
  return p === "R"
    ? "var(--party-r)"
    : p === "D"
      ? "var(--party-d)"
      : "var(--party-i)";
}

export function partyLabel(p: Party): string {
  return p === "R" ? "Republican" : p === "D" ? "Democrat" : "Independent";
}

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

// Billboard uses "WEEK OF MMM DD, YYYY" where the date is the Saturday ending
// the chart week. We just use the current week's Saturday for the mock.
export function currentChartWeekLabel(now = new Date()): string {
  const d = new Date(now);
  const day = d.getDay(); // 0 sun .. 6 sat
  d.setDate(d.getDate() + (6 - day));
  return `WEEK OF ${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, "0")}, ${d.getFullYear()}`;
}

const DAYS_FULL = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

const MONTHS_FULL = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

export function formatReceiptTimestamp(now = new Date()): string {
  return `${DAYS_FULL[now.getDay()]}, ${MONTHS_FULL[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
}
