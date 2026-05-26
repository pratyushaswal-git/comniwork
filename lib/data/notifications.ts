import { prisma } from "@/lib/prisma";

export interface NotificationRow {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  linkTo: string | null;
  createdAt: string; // ISO
}

function shape(row: {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  linkTo: string | null;
  createdAt: Date;
}): NotificationRow {
  return {
    id: row.id,
    type: row.type,
    message: row.message,
    isRead: row.isRead,
    linkTo: row.linkTo,
    createdAt: row.createdAt.toISOString(),
  };
}

// All notifications for a user, newest first. Capped to keep the
// dropdown lean — older items are still in the table for any future
// "all activity" view.
export async function getMyNotifications(
  userId: string,
  limit = 30,
): Promise<NotificationRow[]> {
  const rows = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(shape);
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({ where: { userId, isRead: false } });
}

export async function markRead(id: string, userId: string) {
  // The {id, userId} guard keeps users from flipping somebody else's row
  // even if they guess an id.
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
}

export async function markAllRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}
