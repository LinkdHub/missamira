"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function revalidatePackagesCache() {
  if (!isSupabaseConfigured()) {
    throw new Error("Unauthorized");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  revalidateTag("packages");
  revalidatePath("/");
  revalidatePath("/register");
}
