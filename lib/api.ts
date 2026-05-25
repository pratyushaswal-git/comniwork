import { NextResponse } from "next/server";

// Standard API response shape used across all routes: `{ data, error }`.
// CLAUDE.md rule 6 — every API route returns this exact shape.

export function ok<T>(data: T) {
  return NextResponse.json({ data, error: null });
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ data: null, error }, { status });
}

export function unauthorized() {
  return fail("Not signed in.", 401);
}

export function forbidden() {
  return fail("Not allowed.", 403);
}

export function notFound(what = "Not found.") {
  return fail(what, 404);
}

export function serverError(e: unknown) {
  const msg = e instanceof Error ? e.message : "Server error.";
  return fail(msg, 500);
}
