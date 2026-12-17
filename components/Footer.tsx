import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 mt-auto">
      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
        <p>© 2026 Mon Application Web — Tous droits réservés.</p>

        <div className="flex gap-6">
          <Link href="/" className="hover:text-white transition">
            Accueil
          </Link>
          <Link href="/catalog" className="hover:text-white transition">
            Catalogue
          </Link>
        </div>
      </div>
    </footer>
  );
}
