"use server";

import { revalidatePath, revalidateTag } from "next/cache";

export async function revalidatePackagesCache() {
  revalidateTag("packages");
  revalidatePath("/");
  revalidatePath("/register");
}
