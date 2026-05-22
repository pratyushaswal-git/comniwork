/**
 * Demo seed — populates the database with the "Spark Agency" demo workspace.
 *
 * Run with:  npm run db:seed
 *
 * Destructive: clears all existing Comniwork data, then recreates the demo
 * workspace, team, board, columns, cards, labels, and notes. The demo login
 * (demo@comniwork.app) is created in Supabase Auth if it doesn't exist.
 */

import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";
import { DEMO_EMAIL, DEMO_PASSWORD } from "../lib/demo";

const prisma = new PrismaClient();

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function getOrCreateDemoAuthUser(): Promise<string> {
  const { data: list } = await supabaseAdmin.auth.admin.listUsers();
  const existing = list?.users.find((u) => u.email === DEMO_EMAIL);
  if (existing) {
    // Make sure the password matches the known demo password.
    await supabaseAdmin.auth.admin.updateUserById(existing.id, {
      password: DEMO_PASSWORD,
    });
    return existing.id;
  }
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { name: "Alex" },
  });
  if (error || !data.user) {
    throw new Error(`Could not create demo auth user: ${error?.message}`);
  }
  return data.user.id;
}

async function clearData() {
  await prisma.checklistItem.deleteMany();
  await prisma.checklist.deleteMany();
  await prisma.cardAssignee.deleteMany();
  await prisma.cardLabel.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.card.deleteMany();
  await prisma.column.deleteMany();
  await prisma.board.deleteMany();
  await prisma.label.deleteMany();
  await prisma.note.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.user.deleteMany();
}

interface SeedCard {
  title: string;
  description?: string;
  column: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  dueDate: string | null;
  isRecurring?: boolean;
  recurringRule?: string;
  assignees: string[];
  labels: string[];
  checklist?: { title: string; items: [string, boolean][] };
  comments?: { author: string; content: string }[];
}

async function main() {
  console.log("→ Resolving demo auth user…");
  const demoAuthId = await getOrCreateDemoAuthUser();

  console.log("→ Clearing existing data…");
  await clearData();

  console.log("→ Creating users…");
  const alex = await prisma.user.create({
    data: { id: demoAuthId, email: DEMO_EMAIL, name: "Alex" },
  });
  const maya = await prisma.user.create({
    data: { email: "maya@sparkagency.co", name: "Maya" },
  });
  const riya = await prisma.user.create({
    data: { email: "riya@sparkagency.co", name: "Riya" },
  });
  const dev = await prisma.user.create({
    data: { email: "dev@sparkagency.co", name: "Dev" },
  });
  const sam = await prisma.user.create({
    data: { email: "sam@sparkagency.co", name: "Sam" },
  });
  const team: Record<string, string> = {
    alex: alex.id,
    maya: maya.id,
    riya: riya.id,
    dev: dev.id,
    sam: sam.id,
  };

  console.log("→ Creating workspace…");
  const workspace = await prisma.workspace.create({
    data: { name: "Spark Agency", slug: "spark-agency", color: "#4F46E5" },
  });
  for (const userId of Object.values(team)) {
    await prisma.workspaceMember.create({
      data: { userId, workspaceId: workspace.id },
    });
  }

  console.log("→ Creating labels…");
  const labelDefs = [
    { key: "design", name: "Design", color: "#8B5CF6" },
    { key: "content", name: "Content", color: "#3B82F6" },
    { key: "client", name: "Client", color: "#10B981" },
    { key: "seo", name: "SEO", color: "#F43F5E" },
    { key: "internal", name: "Internal", color: "#334155" },
    { key: "ops", name: "Ops", color: "#F59E0B" },
  ];
  const labelIds: Record<string, string> = {};
  for (const l of labelDefs) {
    const created = await prisma.label.create({
      data: { name: l.name, color: l.color, workspaceId: workspace.id },
    });
    labelIds[l.key] = created.id;
  }

  console.log("→ Creating board and columns…");
  const board = await prisma.board.create({
    data: {
      name: "Client Projects",
      description: "Active client work for Spark Agency",
      workspaceId: workspace.id,
      position: 0,
    },
  });
  const columnNames = ["Backlog", "To Do", "In Progress", "Review", "Done"];
  const columnIds: Record<string, string> = {};
  for (let i = 0; i < columnNames.length; i++) {
    const created = await prisma.column.create({
      data: { name: columnNames[i], boardId: board.id, position: i },
    });
    columnIds[columnNames[i]] = created.id;
  }

  console.log("→ Creating cards…");
  const cards: SeedCard[] = [
    {
      title: "Send weekly report to client",
      column: "To Do",
      priority: "HIGH",
      dueDate: "2026-05-23",
      isRecurring: true,
      recurringRule: "EVERY_FRIDAY",
      assignees: ["maya"],
      labels: ["client", "ops"],
      comments: [
        { author: "alex", content: "Use the new template for this one." },
        { author: "maya", content: "On it — sending by 5pm Friday." },
      ],
    },
    {
      title: "Design homepage mockup",
      description:
        "Create the homepage mockup for the client's new product site, reflecting the Brand v2 direction.",
      column: "In Progress",
      priority: "URGENT",
      dueDate: "2026-05-22",
      assignees: ["riya"],
      labels: ["design", "client"],
      checklist: {
        title: "Pre-launch checklist",
        items: [
          ["Wireframe key sections", true],
          ["Define color palette", true],
          ["Mock hero with imagery", false],
          ["Build navigation states", false],
          ["Spec interactions for dev", false],
        ],
      },
      comments: [
        {
          author: "maya",
          content:
            "Riya — can we push the hero variant with the product shot?",
        },
        {
          author: "riya",
          content: "On it. Pushing v3 by EOD with the product shot.",
        },
      ],
    },
    {
      title: "SEO audit for client site",
      column: "In Progress",
      priority: "MEDIUM",
      dueDate: "2026-05-27",
      assignees: ["dev"],
      labels: ["seo", "client"],
    },
    {
      title: "Team sync meeting prep",
      column: "Backlog",
      priority: "LOW",
      dueDate: "2026-05-26",
      isRecurring: true,
      recurringRule: "EVERY_MONDAY",
      assignees: [],
      labels: ["internal"],
    },
    {
      title: "Review proposal draft",
      column: "Review",
      priority: "HIGH",
      dueDate: "2026-05-21",
      assignees: ["alex"],
      labels: ["client"],
    },
    {
      title: "Social media content plan",
      column: "To Do",
      priority: "MEDIUM",
      dueDate: "2026-05-22",
      assignees: ["sam", "maya"],
      labels: ["content"],
      checklist: {
        title: "Content checklist",
        items: [
          ["Draft April themes", true],
          ["Collect client assets", false],
          ["Schedule first week", false],
        ],
      },
    },
    {
      title: "Update client onboarding deck",
      column: "Done",
      priority: "MEDIUM",
      dueDate: "2026-05-18",
      assignees: ["riya"],
      labels: ["design"],
      checklist: {
        title: "Deck checklist",
        items: [
          ["Refresh cover", true],
          ["Update pricing", true],
          ["Add case study", true],
          ["Proof read", true],
        ],
      },
    },
    {
      title: "Q2 invoice batch",
      column: "Done",
      priority: "LOW",
      dueDate: "2026-05-15",
      assignees: ["alex"],
      labels: ["ops"],
    },
  ];

  const columnPositions: Record<string, number> = {};
  for (const c of cards) {
    const pos = columnPositions[c.column] ?? 0;
    columnPositions[c.column] = pos + 1;

    const card = await prisma.card.create({
      data: {
        title: c.title,
        description: c.description ?? null,
        position: pos,
        priority: c.priority,
        dueDate: c.dueDate ? new Date(c.dueDate) : null,
        isRecurring: c.isRecurring ?? false,
        recurringRule: c.recurringRule ?? null,
        columnId: columnIds[c.column],
      },
    });

    for (const a of c.assignees) {
      await prisma.cardAssignee.create({
        data: { cardId: card.id, userId: team[a] },
      });
    }
    for (const l of c.labels) {
      await prisma.cardLabel.create({
        data: { cardId: card.id, labelId: labelIds[l] },
      });
    }
    if (c.checklist) {
      const checklist = await prisma.checklist.create({
        data: { title: c.checklist.title, cardId: card.id },
      });
      for (let i = 0; i < c.checklist.items.length; i++) {
        const [text, done] = c.checklist.items[i];
        await prisma.checklistItem.create({
          data: {
            text,
            isCompleted: done,
            position: i,
            checklistId: checklist.id,
          },
        });
      }
    }
    for (const cm of c.comments ?? []) {
      await prisma.comment.create({
        data: { content: cm.content, cardId: card.id, userId: team[cm.author] },
      });
    }
  }

  console.log("→ Creating notes…");
  const notes = [
    {
      title: "Client Onboarding SOP",
      folder: "SOPs",
      isPinned: true,
      authorId: maya.id,
      content:
        "Standard checklist for new client kickoff — kickoff call, brief, access setup.",
    },
    {
      title: "Weekly Report Template",
      folder: "SOPs",
      isPinned: false,
      authorId: alex.id,
      content: "Send every Friday by 5pm. Highlights, blockers, next week.",
    },
    {
      title: "Acme Corp — Brand v2",
      folder: "Client Briefs",
      isPinned: true,
      authorId: riya.id,
      content: "Refresh of identity, palette, and homepage. Discovery findings.",
    },
  ];
  for (const n of notes) {
    await prisma.note.create({
      data: { ...n, workspaceId: workspace.id },
    });
  }

  console.log("✓ Seed complete.");
  console.log(`  Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
