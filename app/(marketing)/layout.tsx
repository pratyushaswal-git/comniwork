import type { ReactNode } from "react";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { createClient } from "@/lib/supabase/server";

// Wraps every public marketing page with the same sticky header + footer.
// The header's CTA varies by sign-in state, so we resolve it here on the
// server to avoid a client flicker.
export default async function MarketingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isSignedIn = Boolean(user);

  return (
    <div className="flex min-h-dvh flex-col bg-ink-50 text-ink-900">
      <MarketingHeader isSignedIn={isSignedIn} />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  );
}
