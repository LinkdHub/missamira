import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function createClient() {
  const cookieStore = await cookies();
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options?: CookieOptions }[]
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where cookies cannot be set.
        }
      },
    },
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder")
  );
}

/**
 * Defense-in-depth auth guard for dashboard Server Components.
 * Verifies the user via Supabase Auth server (getUser) and redirects to login if unauthenticated.
 */
export async function requireDashboardAuth() {
  const { supabase, authPromise } = await startDashboardAuth();
  const {
    data: { user },
  } = await authPromise;
  if (!user) {
    redirect("/dashboard/login");
  }

  return { supabase, user };
}

/**
 * Like requireDashboardAuth but returns the auth check as a promise so pages can
 * run it concurrently with their data queries instead of serially before them.
 * Callers MUST await assertDashboardUser(authPromise) before rendering data.
 */
export async function startDashboardAuth() {
  if (!isSupabaseConfigured()) {
    redirect("/dashboard/login");
  }
  const supabase = await createClient();
  return { supabase, authPromise: supabase.auth.getUser() };
}


