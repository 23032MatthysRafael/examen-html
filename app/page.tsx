import Link from "next/link";
import { getCatalogItems } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const items = await getCatalogItems();

  return (
    <section className="max-w-4xl mx-auto py-12 px-4 space-y-10">
      {/* En-tête principal */}
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm text-center space-y-4">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
          Annonces de ventes
        </span>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Annonces
        </h1>

        <p className="max-w-2xl mx-auto text-slate-600 dark:text-slate-300">
          Explorez l&apos;ensemble des fiches enregistrées et filtrez les annonces par catégorie ou appréciation.
        </p>

        <div className="pt-2 flex flex-wrap justify-center gap-4">
          <Link
            href="/catalog"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            Explorer les annonces ({items.length} entrée{items.length > 1 ? "s" : ""})
          </Link>
        </div>
      </div>

      {/* 3 cartes de présentation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-1">
            Les bonnes affaires
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Rechercher des petites anonces aux meilleurs prix
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-1">
            Filtres combinés
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Recherche par mot-clé et catégorie pour trouver les meilleures anonces.
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-1">
            Ajout simplifié
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Publiez de nouvelles anonces simples a prix rond.
          </p>
        </div>
      </div>
    </section>
  );
}
