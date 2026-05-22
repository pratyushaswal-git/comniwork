// Shared domain types for Comniwork.
// During the UI-first build these describe the mock data shape; the same
// shapes will be reused once the Prisma/Supabase backend is wired in.

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type DueState = "normal" | "today" | "overdue" | "done";

export type ColumnId = "backlog" | "todo" | "progress" | "review" | "done";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  color: string;
}

export interface PriorityStyle {
  label: string;
  bg: string;
  fg: string;
  dot: string;
}

export interface LabelStyle {
  name: string;
  bg: string;
  fg: string;
}

export interface Checklist {
  done: number;
  total: number;
}

export interface Card {
  id: string;
  title: string;
  column: ColumnId;
  priority: Priority;
  labels: string[];
  recurring: boolean;
  recurringRule?: string;
  assignees: string[];
  due: string;
  dueState: DueState;
  checklist: Checklist;
  comments: number;
  attachments: number;
}

export interface BoardColumn {
  id: ColumnId;
  name: string;
}

// The signed-in user, as passed into the dashboard chrome.
export interface ChromeUser {
  id: string;
  name: string;
  email: string;
}
