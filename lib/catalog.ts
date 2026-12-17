"use server";

import { revalidatePath } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { catalogTable } from "@/db/schema";

const ROUTE = "/catalog"; // <-- ADAPTER selon le nom de ta route

export async function getCatalogItems() {
  return await db.select().from(catalogTable).orderBy(desc(catalogTable.createdAt));
}

export async function createCatalogItem(form: FormData) {
  const title = String(form.get("title") ?? "").trim();
  const subtitle = String(form.get("subtitle") ?? "").trim();
  const category = String(form.get("category") ?? "Général").trim();
  const rating = Number(form.get("rating") ?? 5);
  const numericValue = Number(form.get("numericValue") ?? 0);
  const description = String(form.get("description") ?? "").trim();

  if (!title || !subtitle || !description) return;

  await db.insert(catalogTable).values({
    title,
    subtitle,
    category: category || "Général",
    rating: Math.min(5, Math.max(1, rating)),
    numericValue: Math.max(0, numericValue),
    description,
  });

  revalidatePath(ROUTE);
}

export async function updateCatalogItem(form: FormData) {
  const id = String(form.get("id") ?? "");
  const title = String(form.get("title") ?? "").trim();
  const subtitle = String(form.get("subtitle") ?? "").trim();
  const category = String(form.get("category") ?? "Général").trim();
  const rating = Number(form.get("rating") ?? 5);
  const numericValue = Number(form.get("numericValue") ?? 0);
  const description = String(form.get("description") ?? "").trim();

  if (!id || !title || !subtitle || !description) return;

  await db
    .update(catalogTable)
    .set({
      title,
      subtitle,
      category: category || "Général",
      rating: Math.min(5, Math.max(1, rating)),
      numericValue: Math.max(0, numericValue),
      description,
    })
    .where(eq(catalogTable.id, id));

  revalidatePath(ROUTE);
}

export async function deleteCatalogItem(id: string) {
  await db.delete(catalogTable).where(eq(catalogTable.id, id));
  revalidatePath(ROUTE);
}
