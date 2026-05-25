import { prisma } from "@/lib/prisma";
import { CARD_INCLUDE, toCardView, type CardView } from "./view-models";

// All cards assigned to a given user, across every workspace they're in.
export async function getCardsAssignedToUser(
  userId: string,
): Promise<CardView[]> {
  const cards = await prisma.card.findMany({
    where: { assignees: { some: { userId } } },
    include: CARD_INCLUDE,
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
  });
  return cards.map(toCardView);
}

// Stats for the dashboard's signed-in user.
export interface UserCardStats {
  total: number;
  dueToday: number;
  overdue: number;
  doneThisWeek: number;
}

export async function getUserCardStats(userId: string): Promise<UserCardStats> {
  const cards = await getCardsAssignedToUser(userId);
  const startOfWeek = new Date();
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // Sunday

  let dueToday = 0;
  let overdue = 0;
  let doneThisWeek = 0;
  for (const c of cards) {
    if (c.dueState === "today") dueToday++;
    if (c.dueState === "overdue") overdue++;
    if (c.dueState === "done") doneThisWeek++;
  }

  return {
    total: cards.length,
    dueToday,
    overdue,
    doneThisWeek,
  };
}
