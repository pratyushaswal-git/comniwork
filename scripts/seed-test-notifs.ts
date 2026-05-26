// One-shot script to insert a few notifications for the demo user so we
// can verify the dropdown UI end-to-end. Run with:
//   npx dotenv -e .env.local -- tsx scripts/seed-test-notifs.ts
// Safe to re-run — it just appends rows.

import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

async function main() {
  const u = await p.user.findUnique({
    where: { email: "demo@comniwork.app" },
  });
  if (!u) throw new Error("demo user missing");
  await p.notification.createMany({
    data: [
      {
        userId: u.id,
        type: "MENTIONED",
        message: 'Maya mentioned you on "Review proposal draft"',
        linkTo: "/spark-agency/notes",
      },
      {
        userId: u.id,
        type: "ASSIGNED",
        message: 'Riya assigned you to "Send weekly report to client"',
      },
      {
        userId: u.id,
        type: "DUE_SOON",
        message: '"Team sync meeting prep" is due tomorrow',
        isRead: true,
      },
    ],
  });
  const count = await p.notification.count({ where: { userId: u.id } });
  console.log("inserted, total for user:", count);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => p.$disconnect());
