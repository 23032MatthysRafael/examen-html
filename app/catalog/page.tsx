import { getCatalogItems } from "@/lib/catalog";
import CatalogManager from "@/components/CatalogManager";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const items = await getCatalogItems();

  return (
    <section className="max-w-5xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6 dark:text-white">Catalogue</h1>
      <CatalogManager initialItems={items} valueUnit="€" />
    </section>
  );
}
