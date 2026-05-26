-- Full-text search support for notes.
--
-- Adds a generated tsvector column combining title (weight A) + content
-- (weight B), with a GIN index so ts queries stay sub-millisecond as
-- the table grows. The column is GENERATED ALWAYS so it stays in sync
-- automatically — no trigger, no application-side bookkeeping.
--
-- The column is not modelled in `prisma/schema.prisma` (Prisma 6 has
-- limited support for generated tsvector columns); we query it with
-- prisma.$queryRaw from lib/data/notes.ts.

ALTER TABLE "Note"
  ADD COLUMN "search_vector" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce("title", '')), 'A') ||
    setweight(to_tsvector('english', coalesce("content", '')), 'B')
  ) STORED;

CREATE INDEX "Note_search_vector_idx" ON "Note" USING GIN ("search_vector");
