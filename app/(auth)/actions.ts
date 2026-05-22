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
  if (!data.user) return { error: "Could not create your account." };

  await prisma.user.upsert({
    where: { id: data.user.id },
    update: { name: cleanName },
    create: { id: data.user.id, email: cleanEmail, name: cleanName },
  });

  if (!data.session) {
    // Email confirmation is enabled — no session yet.
    return { error: "Check your email to confirm your account, then sign in." };
  }

  redirect("/dashboard");
}

// Sign out and return to the login page.
export async function signOut(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
