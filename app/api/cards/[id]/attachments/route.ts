import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { canEditCard, getCurrentUser } from "@/lib/auth";
import { createAttachment } from "@/lib/data/attachments";
import {
  ATTACHMENT_BUCKET,
  adminClient,
  ensureAttachmentBucket,
} from "@/lib/supabase/admin";

// POST /api/cards/[id]/attachments
// Multipart: field `file` (the upload). Optional field `name` (display name).
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditCard(user.id, params.id);
    if (!allowed) return forbidden();

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("file is required.");
    const name =
      typeof form.get("name") === "string"
        ? (form.get("name") as string).trim() || file.name
        : file.name;

    await ensureAttachmentBucket();

    // Object path: <cardId>/<timestamp>-<filename>
    const safeName = name.replace(/[^A-Za-z0-9._-]+/g, "_");
    const path = `${params.id}/${Date.now()}-${safeName}`;
    const buf = Buffer.from(await file.arrayBuffer());

    const supa = adminClient();
    const upload = await supa.storage.from(ATTACHMENT_BUCKET).upload(path, buf, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });
    if (upload.error) return fail(upload.error.message, 500);

    const { data: pub } = supa.storage.from(ATTACHMENT_BUCKET).getPublicUrl(path);
    const row = await createAttachment({
      cardId: params.id,
      name,
      url: pub.publicUrl,
    });
    return ok({ ...row, path });
  } catch (e) {
    return serverError(e);
  }
}
