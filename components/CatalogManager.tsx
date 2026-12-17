"use client";

import { useState } from "react";
import { CatalogItem } from "@/db/schema";
import {
  createCatalogItem,
  updateCatalogItem,
  deleteCatalogItem,
} from "@/lib/catalog";

type SortMode = "date-desc" | "date-asc" | "rating-desc" | "rating-asc" | "alpha-asc";

export default function CatalogManager({
  initialItems,
  valueUnit = "€", // ADAPTER : "€" (annonces), "min" (films/recettes) ou "h" (jeux)
}: {
  initialItems: CatalogItem[];
  valueUnit?: string;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [minRating, setMinRating] = useState(1);
  const [sortBy, setSortBy] = useState<SortMode>("date-desc");
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);

  // Liste dynamique des catégories présentes en base
  const categories = Array.from(new Set(initialItems.map((i) => i.category)));

  const averageRating =
    initialItems.length === 0
      ? 0
      : Math.round(
          (initialItems.reduce((acc, item) => acc + item.rating, 0) /
            initialItems.length) *
            10
        ) / 10;

  // Filtrage combiné (mot-clé + catégorie + note minimale)
  const filtered = initialItems.filter((item) => {
    const matchText =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "ALL" || item.category === category;
    const matchRating = item.rating >= minRating;
    return matchText && matchCat && matchRating;
  });

  // Classement
  const displayed = [...filtered].sort((a, b) => {
    if (sortBy === "rating-desc") return b.rating - a.rating;
    if (sortBy === "rating-asc") return a.rating - b.rating;
    if (sortBy === "alpha-asc") return a.title.localeCompare(b.title, "fr");
    if (sortBy === "date-asc") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-6">
      {/* 1. INDICATEURS STATISTIQUES */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <p className="text-xs uppercase text-slate-500">Total éléments</p>
          <p className="text-2xl font-bold dark:text-white">{initialItems.length}</p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <p className="text-xs uppercase text-slate-500">Note moyenne de l'Etat des anonces</p>
          <p className="text-2xl font-bold text-amber-500">{averageRating} / 5 ★</p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 col-span-2 sm:col-span-1">
          <p className="text-xs uppercase text-slate-500">Affichés</p>
          <p className="text-2xl font-bold text-blue-600">{displayed.length}</p>
        </div>
      </div>

      {/* 2. FORMULAIRE D'AJOUT */}
      <form
        action={createCatalogItem}
        className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3"
      >
        <h2 className="font-bold text-lg dark:text-white">Ajouter un élément</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <input
            name="title"
            placeholder="Nom  *"
            required
            className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <input
            name="subtitle"
            placeholder="n° téléphone / mail"
            required
            className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <input
            name="category"
            placeholder="Catégorie *"
            required
            className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <select
            name="rating"
            defaultValue="5"
            className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          >
            <option value="5">ETAT : 5 / 5 ★★★★★</option>
            <option value="4">ETAT : 4 / 5 ★★★★☆</option>
            <option value="3">ETAT : 3 / 5 ★★★☆☆</option>
            <option value="2">ETAT : 2 / 5 ★★☆☆☆</option>
            <option value="1">ETAT : 1 / 5 ★☆☆☆☆</option>
          </select>
          <input
            name="numericValue"
            type="number"
            min="0"
            placeholder={`Valeur (${valueUnit})`}
            className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <textarea
          name="description"
          placeholder="Description détaillée *"
          rows={2}
          required
          className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg cursor-pointer"
        >
          + Enregistrer
        </button>
      </form>

      {/* 3. BARRE DE RECHERCHE, FILTRES ET TRI */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher..."
          className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white"
        >
          <option value="ALL">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white"
        >
          <option value={1}>Tout les états (≥ 1★)</option>
          <option value={3}>3★ et plus</option>
          <option value={4}>4★ et plus</option>
          <option value={5}>Uniquement 5★</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortMode)}
          className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white"
        >
          <option value="date-desc">Plus récents d&apos;abord</option>
          <option value="date-asc">Plus anciens d&apos;abord</option>
          <option value="rating-desc">Meilleures notes d&apos;abord</option>
          <option value="rating-asc">Notes croissantes</option>
          <option value="alpha-asc">Alphabétique A → Z</option>
        </select>
      </div>

      {/* 4. GRILLE DES FICHES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayed.map((item) => (
          <article
            key={item.id}
            className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
                  {item.category}
                </span>
                <span className="text-sm font-bold text-amber-500">
                  {"★".repeat(item.rating)}
                  {"☆".repeat(5 - item.rating)}
                </span>
              </div>

              <div className="flex justify-between items-baseline gap-2">
                <h3 className="text-lg font-bold dark:text-white">{item.title}</h3>
                {item.numericValue > 0 && (
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {item.numericValue} {valueUnit}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                {item.subtitle} • {new Date(item.createdAt).toLocaleDateString("fr-BE")}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(item)}
                className="text-sm bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:text-white px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Modifier
              </button>
              <form action={deleteCatalogItem.bind(null, item.id)}>
                <button
                  type="submit"
                  className="text-sm bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Supprimer
                </button>
              </form>
            </div>
          </article>
        ))}
      </div>

      {/* 5. MODALE DE MODIFICATION */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            action={async (formData) => {
              await updateCatalogItem(formData);
              setEditingItem(null);
            }}
            className="w-full max-w-lg p-6 rounded-xl bg-white dark:bg-slate-800 space-y-3 shadow-xl"
          >
            <h3 className="text-lg font-bold dark:text-white">Modifier la fiche</h3>
            <input type="hidden" name="id" value={editingItem.id} />
            <input
              name="title"
              defaultValue={editingItem.title}
              required
              className="w-full p-2.5 rounded-lg border dark:bg-slate-900 dark:border-slate-600 dark:text-white"
            />
            <input
              name="subtitle"
              defaultValue={editingItem.subtitle}
              required
              className="w-full p-2.5 rounded-lg border dark:bg-slate-900 dark:border-slate-600 dark:text-white"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                name="category"
                defaultValue={editingItem.category}
                required
                className="p-2.5 rounded-lg border dark:bg-slate-900 dark:border-slate-600 dark:text-white"
              />
              <input
                name="rating"
                type="number"
                min="1"
                max="5"
                defaultValue={editingItem.rating}
                className="p-2.5 rounded-lg border dark:bg-slate-900 dark:border-slate-600 dark:text-white"
              />
              <input
                name="numericValue"
                type="number"
                min="0"
                defaultValue={editingItem.numericValue}
                className="p-2.5 rounded-lg border dark:bg-slate-900 dark:border-slate-600 dark:text-white"
              />
            </div>
            <textarea
              name="description"
              defaultValue={editingItem.description}
              rows={3}
              required
              className="w-full p-2.5 rounded-lg border dark:bg-slate-900 dark:border-slate-600 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 dark:text-white cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
