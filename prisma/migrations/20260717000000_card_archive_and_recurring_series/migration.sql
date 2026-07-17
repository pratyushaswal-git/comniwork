-- Board archival + one-instance recurring tasks.
--
-- 1. Card.archivedAt — soft-delete/archive. Non-null hides the card from
--    the board, calendar, dashboard, and due-date sweeps, but it stays
--    fully restorable.
-- 2. Card.recurringSeriesId — groups every card the recurring scheduler
--    has produced for one recurring task. The single card in the series
--    with isRecurring=true is the "carrier" (the current live instance).
-- 3. Board.autoArchiveDoneDays — per-board auto-archive threshold for
--    cards sitting in a "Done" column (0 disables it).
--
-- Authored manually + applied via `prisma migrate deploy` (the same
-- approach as the tsvector + workspace-invites migrations) because
-- `prisma migrate dev` is interactive and also wants to drop the dormant
-- Note.search_vector column, which we intentionally leave in place.

-- AlterTable
ALTER TABLE "Card" ADD COLUMN "archivedAt" TIMESTAMP(3);
ALTER TABLE "Card" ADD COLUMN "recurringSeriesId" TEXT;

-- AlterTable
ALTER TABLE "Board" ADD COLUMN "autoArchiveDoneDays" INTEGER NOT NULL DEFAULT 14;

-- CreateIndex
CREATE INDEX "Card_columnId_archivedAt_idx" ON "Card"("columnId", "archivedAt");
CREATE INDEX "Card_recurringSeriesId_idx" ON "Card"("recurringSeriesId");

-- Backfill: give every existing recurring carrier its own series id.
UPDATE "Card" SET "recurringSeriesId" = "id" WHERE "isRecurring" = true;
