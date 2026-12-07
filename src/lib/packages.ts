import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { PackageRow } from "@/types/database";

const fetchActivePackagesCached = unstable_cache(
  async (): Promise<PackageRow[]> => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key || url.includes("placeholder")) return [];

    try {
      const supabase = createSupabaseClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await supabase
        .from("packages")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (error || !data) return [];
      return data as PackageRow[];
    } catch {
      return [];
    }
  },
  ["active-packages"],
  { revalidate: 60, tags: ["packages"] }
);

/**
 * Fetches active grade packages from Supabase ordered by sort_order (cached for 60s).
 * Returns an empty array if Supabase is not configured or the query fails.
 */
export async function getActivePackages(): Promise<PackageRow[]> {
  if (!isSupabaseConfigured()) return [];
  return fetchActivePackagesCached();
}
