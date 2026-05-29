"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

interface ActionResult {
  error?: string;
  // Non-error feedback (e.g. "check your email") — shown as a success notice,
  // not a failure.
  notice?: string;
}

// Sign in with email + password. Redirects to /dashboard on success.
export async function signIn(
  email: string,
  password: string,
): Promise<ActionResult | void> {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { error: error.message };
  redirect("/dashboard");
}

// Register a new account. Creates the Supabase auth user and the matching
// Prisma profile row, then redirects to /dashboard.
export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<ActionResult | void> {
  const supabase = createClient();
  const cleanEmail = email.trim();
  const cleanName = name.trim();

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: { data: { name: cleanName } },
  });
  // A real failure (weak password, invalid email, sign-ups disabled, etc.).
  if (error) return { error: error.message };

  // No error → Supabase accepted the sign-up. Two success shapes:
  //  • a session  → "Confirm email" is OFF, the user is logged in now.
  //  • no session → "Confirm email" is ON; Supabase sent a confirmation
  //    link and returns no session (and, depending on config + anti-
  //    enumeration, possibly a null user). This is success, NOT an error.
  // The profile row is best-effort here; `getCurrentUser` self-heals and
  // creates it on the user's first authenticated request regardless.
  if (data.user?.id) {
    try {
      await prisma.user.upsert({
        where: { id: data.user.id },
        update: { name: cleanName },
        create: { id: data.user.id, email: cleanEmail, name: cleanName },
      });
    } catch (e) {
      console.error("signUp profile upsert failed (will self-heal)", e);
    }
  }

  if (data.session) {
    // Confirmation disabled — straight into the app.
    redirect("/dashboard");
  }

  // Confirmation required — guide them to their inbox. Phrased to stay
  // enumeration-safe (covers both new emails and already-registered ones).
  return {
    notice:
      "Almost there — check your email for a confirmation link, then sign in.",
  };
}

// Sign out and return to the login page.
export async function signOut(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
