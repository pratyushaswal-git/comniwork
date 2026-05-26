// One-shot cleanup matching scripts/seed-test-notifs.ts — wipes the
// demo user's test notifications back out. Safe to re-run.

import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

async function main() {
  const u = await p.user.findUnique({
    where: { email: "demo@comniwork.app" },
  });
  if (!u) throw new Error("demo user missing");
  const result = await p.notification.deleteMany({ where: { userId: u.id } });
  console.log("deleted:", result.count);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => p.$disconnect());
