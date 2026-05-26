import type { NextRequest } from "next/server";
import { forbidden, notFound, ok, serverError, unauthorized } from "@/lib/api";
import { canEditAttachment, getCurrentUser } from "@/lib/auth";
import {
  deleteAttachmentRow,
  getAttachment,
} from "@/lib/data/attachments";
import { ATTACHMENT_BUCKET, adminClient } from "@/lib/supabase/admin";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditAttachment(user.id, params.id);
    if (!allowed) return forbidden();

    const row = await getAttachment(params.id);
    if (!row) return notFound("Attachment not found.");

    // Derive the storage path from the public URL. Public URLs look like:
    //   https://<proj>.supabase.co/storage/v1/object/public/<bucket>/<path>
    const marker = `/${ATTACHMENT_BUCKET}/`;
    const idx = row.url.indexOf(marker);
    if (idx !== -1) {
      const path = decodeURIComponent(row.url.slice(idx + marker.length));
      const supa = adminClient();
      await supa.storage.from(ATTACHMENT_BUCKET).remove([path]);
    }
    await deleteAttachmentRow(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
