// Mock data for the UI-first build. Ported from the Claude Design prototype
// (design/project/src/shared.jsx). Replaced by real Supabase queries later.

import type {
  BoardColumn,
  Card,
  LabelStyle,
  Priority,
  PriorityStyle,
  TeamMember,
} from "@/types";

export const TEAM: TeamMember[] = [
  { id: "alex", name: "Alex", email: "alex@sparkagency.co", color: "#4F46E5" },
  { id: "maya", name: "Maya", email: "maya@sparkagency.co", color: "#10B981" },
  { id: "riya", name: "Riya", email: "riya@sparkagency.co", color: "#F59E0B" },
  { id: "dev", name: "Dev", email: "dev@sparkagency.co", color: "#F43F5E" },
  { id: "sam", name: "Sam", email: "sam@sparkagency.co", color: "#8B5CF6" },
];

export const TEAM_MAP: Record<string, TeamMember> = Object.fromEntries(
  TEAM.map((m) => [m.id, m]),
);

export const PRIO: Record<Priority, PriorityStyle> = {
  LOW: { label: "LOW", bg: "#F1F5F9", fg: "#475569", dot: "#94A3B8" },
  MEDIUM: { label: "MEDIUM", bg: "#DBEAFE", fg: "#1D4ED8", dot: "#3B82F6" },
  HIGH: { label: "HIGH", bg: "#FEF3C7", fg: "#92400E", dot: "#F59E0B" },
  URGENT: { label: "URGENT", bg: "#FFE4E6", fg: "#9F1239", dot: "#F43F5E" },
};

export const LABELS: Record<string, LabelStyle> = {
  design: { name: "Design", bg: "#EDE9FE", fg: "#5B21B6" },
  content: { name: "Content", bg: "#DBEAFE", fg: "#1D4ED8" },
  client: { name: "Client", bg: "#D1FAE5", fg: "#065F46" },
  seo: { name: "SEO", bg: "#FFE4E6", fg: "#9F1239" },
  internal: { name: "Internal", bg: "#F1F5F9", fg: "#334155" },
  ops: { name: "Ops", bg: "#FEF3C7", fg: "#92400E" },
};

export const COLUMNS: BoardColumn[] = [
  { id: "backlog", name: "Backlog" },
  { id: "todo", name: "To Do" },
  { id: "progress", name: "In Progress" },
  { id: "review", name: "Review" },
  { id: "done", name: "Done" },
];

// Per-column accent dots used in the Kanban headers.
export const COLUMN_TINTS: Record<string, string> = {
  backlog: "#94A3B8",
  todo: "#3B82F6",
  progress: "#F59E0B",
  review: "#8B5CF6",
  done: "#10B981",
};

// Cards distributed across columns.
export const CARDS: Card[] = [
  {
    id: "c1",
    title: "Send weekly report to client",
    column: "todo",
    priority: "HIGH",
    labels: ["client", "ops"],
    recurring: true,
    recurringRule: "Every Friday",
    assignees: ["maya"],
    due: "Fri, May 23",
    dueState: "normal",
    checklist: { done: 0, total: 0 },
    comments: 2,
    attachments: 0,
  },
  {
    id: "c2",
    title: "Design homepage mockup",
    column: "progress",
    priority: "URGENT",
    labels: ["design", "client"],
    recurring: false,
    assignees: ["riya"],
    due: "Wed, May 21",
    dueState: "today",
    checklist: { done: 2, total: 5 },
    comments: 3,
    attachments: 1,
  },
  {
    id: "c3",
    title: "SEO audit for client site",
    column: "progress",
    priority: "MEDIUM",
    labels: ["seo", "client"],
    recurring: false,
    assignees: ["dev"],
    due: "Tue, May 27",
    dueState: "normal",
    checklist: { done: 0, total: 0 },
    comments: 1,
    attachments: 0,
  },
  {
    id: "c4",
    title: "Team sync meeting prep",
    column: "backlog",
    priority: "LOW",
    labels: ["internal"],
    recurring: true,
    recurringRule: "Every Monday",
    assignees: [],
    due: "Mon, May 26",
    dueState: "normal",
    checklist: { done: 0, total: 0 },
    comments: 0,
    attachments: 0,
  },
  {
    id: "c5",
    title: "Review proposal draft",
    column: "review",
    priority: "HIGH",
    labels: ["client"],
    recurring: false,
    assignees: ["alex"],
    due: "Today",
    dueState: "overdue",
    checklist: { done: 0, total: 0 },
    comments: 4,
    attachments: 2,
  },
  {
    id: "c6",
    title: "Social media content plan",
    column: "todo",
    priority: "MEDIUM",
    labels: ["content"],
    recurring: false,
    assignees: ["sam", "maya"],
    due: "Thu, May 22",
    dueState: "normal",
    checklist: { done: 1, total: 3 },
    comments: 1,
    attachments: 0,
  },
];

// Cards already in the Done column (for visual completeness).
export const DONE_CARDS: Card[] = [
  {
    id: "d1",
    title: "Update client onboarding deck",
    column: "done",
    priority: "MEDIUM",
    labels: ["design"],
    recurring: false,
    assignees: ["riya"],
    due: "May 18",
    dueState: "done",
    checklist: { done: 4, total: 4 },
    comments: 2,
    attachments: 1,
  },
  {
    id: "d2",
    title: "Q2 invoice batch",
    column: "done",
    priority: "LOW",
    labels: ["ops"],
    recurring: false,
    assignees: ["alex"],
    due: "May 15",
    dueState: "done",
    checklist: { done: 0, total: 0 },
    comments: 0,
    attachments: 0,
  },
];

export const ALL_CARDS: Card[] = [...CARDS, ...DONE_CARDS];

// Current signed-in user for the mock build.
export const CURRENT_USER = TEAM_MAP.alex;

// The active workspace for the mock build.
export const WORKSPACE = {
  name: "Spark Agency",
  slug: "spark-agency",
  color: "#4F46E5",
};
