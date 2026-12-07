import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { PackageRow } from "@/types/database";

/**
 * Fetches active grade packages from Supabase ordered by sort_order.
 * Returns an empty array if Supabase is not configured or the query fails.
 */
export async function getActivePackages(): Promise<PackageRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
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
}
