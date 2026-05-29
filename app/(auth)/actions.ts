"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

interface ActionError {
  error: string;
}

// Sign in with email + password. Redirects to /dashboard on success.
export async function signIn(
  email: string,
  password: string,
): Promise<ActionError | void> {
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
): Promise<ActionError | void> {
  const supabase = createClient();
  const cleanEmail = email.trim();
  const cleanName = name.trim();

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: { data: { name: cleanName } },
  });
  if (error) return { error: error.message };

  // Supabase anti-enumeration: when "Confirm email" is enabled and the email
  // is ALREADY registered, signUp succeeds with no error but returns a user
  // whose `identities` array is empty (and no session). Treat that as the
  // "already exists" case rather than the opaque catch-all.
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return {
      error: "An account with this email already exists — try signing in.",
    };
  }
  if (!data.user) {
    return {
      error:
        "Couldn't create your account. Sign-ups may be disabled — contact your admin or try again.",
    };
  }

  // Mirror the auth user into our own profile table. If this fails the auth
  // user still exists, so surface a clear, recoverable message instead of
  // letting the server action throw an opaque 500.
  try {
    await prisma.user.upsert({
      where: { id: data.user.id },
      update: { name: cleanName },
      create: { id: data.user.id, email: cleanEmail, name: cleanName },
    });
  } catch (e) {
    console.error("signUp profile upsert failed", e);
    return {
      error:
        "Your login was created but we couldn't finish setting up your profile. Please try signing in.",
    };
  }

  if (!data.session) {
    // Email confirmation is enabled — no session yet.
    return {
      error: "Check your email to confirm your account, then sign in.",
    };
  }

  redirect("/dashboard");
}

// Sign out and return to the login page.
export async function signOut(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
