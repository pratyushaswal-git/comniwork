import { createClient } from "@supabase/supabase-js";

// Service-role Supabase client — has full access, never expose to the
// browser. Used for storage operations (creating buckets, uploading files
// on behalf of the user) where we've already verified workspace membership.
let cached: ReturnType<typeof createClient> | null = null;

export function adminClient() {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase admin client requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

export const ATTACHMENT_BUCKET = "card-attachments";

// Make sure the bucket exists. Idempotent — safe to call on every upload.
// Uses an internal flag so we only hit the API once per server process.
let bucketReady = false;
export async function ensureAttachmentBucket() {
  if (bucketReady) return;
  const supa = adminClient();
  const { data, error } = await supa.storage.getBucket(ATTACHMENT_BUCKET);
  if (data) {
    bucketReady = true;
    return;
  }
  // "Bucket not found" is the expected miss case; any other error bubbles.
  if (error && !/not found/i.test(error.message)) {
    throw error;
  }
  const { error: createErr } = await supa.storage.createBucket(
    ATTACHMENT_BUCKET,
    {
      public: true,
      fileSizeLimit: 20 * 1024 * 1024, // 20 MB
    },
  );
  if (createErr && !/already exists/i.test(createErr.message)) {
    throw createErr;
  }
  bucketReady = true;
}
