import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { addMemberByEmail } from "@/lib/data/members";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const member = await isWorkspaceMember(user.id, params.id);
    if (!member) return forbidden();
    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!email) return fail("Email is required.");
    const created = await addMemberByEmail(params.id, email);
    return ok(created);
  } catch (e) {
    return serverError(e);
  }
}
