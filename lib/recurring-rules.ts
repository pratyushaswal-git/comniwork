// Pure recurrence-rule vocabulary — no server-only imports, so both
// server data code (lib/data/recurring.ts) and client components
// (CardModal, RecurringList) can share a single source of truth instead
// of maintaining their own (previously diverging) copies.

export const RECURRING_RULES = [
  "DAILY",
  "EVERY_MONDAY",
  "WEEKLY",
  "BIWEEKLY",
  "MONTHLY",
  "FIRST_OF_MONTH",
] as const;
export type RecurringRule = (typeof RECURRING_RULES)[number];

export const RECURRING_LABELS: Record<RecurringRule, string> = {
  DAILY: "Daily",
  EVERY_MONDAY: "Every Monday",
  WEEKLY: "Weekly",
  BIWEEKLY: "Bi-weekly",
  MONTHLY: "Monthly",
  FIRST_OF_MONTH: "1st of every month",
};
