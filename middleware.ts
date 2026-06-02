import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the Supabase auth session on every request and guards routes:
// unauthenticated users are sent to /login, authenticated users are kept
// out of the auth pages.
export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAuthPage = path === "/login" || path === "/register";
  // Endpoints that authenticate themselves (e.g. the Vercel cron uses
  // an Authorization: Bearer <CRON_SECRET> header instead of a session)
  // must bypass the redirect-to-login gate.
  const isSelfAuthed =
    path === "/api/recurring/run" || path === "/api/notifications/sweep";
  // Public marketing pages + the contact form's POST endpoint. Logged-in
  // users still see these — the header just swaps its CTA.
  const isMarketing =
    path === "/" ||
    path === "/features" ||
    path === "/pricing" ||
    path === "/faq" ||
    path === "/contact" ||
    path === "/privacy" ||
    path === "/terms" ||
    path === "/pitch-deck" ||
    path === "/api/contact";
  const isPublic = isAuthPage || isMarketing || isSelfAuthed;

  if (!user && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    // Run on everything except Next.js internals, static assets, and
    // public metadata files (manifest/robots/sitemap) that crawlers and
    // the PWA installer fetch without a session.
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf)$).*)",
  ],
};
