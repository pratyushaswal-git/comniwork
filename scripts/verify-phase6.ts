// One-shot end-to-end verification for the Phase 6 notification writers.
// Runs against the local Supabase DB. Cleans up after itself.
//   npx dotenv -e .env.local -- tsx scripts/verify-phase6.ts

import { PrismaClient } from "@prisma/client";

import {
  notifyAssigned,
  notifyCardDone,
  runDueDateNotifier,
} from "../lib/data/notifications";

const p = new PrismaClient();

async function main() {
  const demo = await p.user.findUnique({
    where: { email: "demo@comniwork.app" },
  });
  if (!demo) throw new Error("demo user missing");
  // Pick any *other* workspace member to use as the recipient.
  const member = await p.workspaceMember.findFirst({
    where: { userId: { not: demo.id } },
    include: { user: true },
  });
  if (!member) throw new Error("need a second member in the workspace");
  const recipient = member.user;

  // Use any card in the demo workspace.
  const card = await p.card.findFirst({
    where: { column: { board: { workspaceId: member.workspaceId } } },
    include: { assignees: true, column: true },
  });
  if (!card) throw new Error("no card available");

  console.log("Recipient:", recipient.email);
  console.log("Card:", card.title, "in", card.column.name);

  const beforeAll = await p.notification.count({
    where: { userId: recipient.id },
  });

  // ——— ASSIGNED ———
  await notifyAssigned({
    cardId: card.id,
    actorId: demo.id,
    addedUserIds: [recipient.id],
  });
  const assignedRow = await p.notification.findFirst({
    where: { userId: recipient.id, type: "ASSIGNED" },
    orderBy: { createdAt: "desc" },
  });
  console.log("ASSIGNED →", assignedRow?.message, "/ link:", assignedRow?.linkTo);

  // ——— CARD_MOVED (Done) ———
  // Temporarily assign the recipient so notifyCardDone fans out.
  const wasAssigned = card.assignees.some((a) => a.userId === recipient.id);
  if (!wasAssigned) {
    await p.cardAssignee.create({
      data: { cardId: card.id, userId: recipient.id },
    });
  }
  await notifyCardDone({ cardId: card.id, actorId: demo.id });
  if (!wasAssigned) {
    await p.cardAssignee.delete({
      where: {
        cardId_userId: { cardId: card.id, userId: recipient.id },
      },
    });
  }
  const moveRow = await p.notification.findFirst({
    where: { userId: recipient.id, type: "CARD_MOVED" },
    orderBy: { createdAt: "desc" },
  });
  console.log("CARD_MOVED →", moveRow?.message);

  // ——— DUE_SOON / OVERDUE sweep ———
  // Push the card's dueDate to 1h from now so DUE_SOON fires. Also make
  // sure the recipient is an assignee for the sweep, then back to clean.
  const origDue = card.dueDate;
  await p.cardAssignee.upsert({
    where: { cardId_userId: { cardId: card.id, userId: recipient.id } },
    update: {},
    create: { cardId: card.id, userId: recipient.id },
  });
  const inOneHour = new Date(Date.now() + 60 * 60 * 1000);
  await p.card.update({
    where: { id: card.id },
    data: { dueDate: inOneHour },
  });
  const sweepSoon = await runDueDateNotifier();
  console.log("Sweep (due soon):", sweepSoon);

  // Idempotent re-run — should add 0 new rows.
  const sweepAgain = await runDueDateNotifier();
  console.log("Sweep (idempotent re-run):", sweepAgain);

  // Now make it OVERDUE.
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  await p.card.update({
    where: { id: card.id },
    data: { dueDate: yesterday },
  });
  const sweepOver = await runDueDateNotifier();
  console.log("Sweep (overdue):", sweepOver);

  // Cleanup
  await p.card.update({
    where: { id: card.id },
    data: { dueDate: origDue },
  });
  if (!wasAssigned) {
    await p.cardAssignee.deleteMany({
      where: { cardId: card.id, userId: recipient.id },
    });
  }
  const cleanup = await p.notification.deleteMany({
    where: {
      userId: recipient.id,
      createdAt: { gte: new Date(Date.now() - 60 * 1000) },
    },
  });
  console.log("Cleaned up", cleanup.count, "test notification(s).");

  const afterAll = await p.notification.count({
    where: { userId: recipient.id },
  });
  console.log("Recipient notif count before/after:", beforeAll, "→", afterAll);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => p.$disconnect());
