import Link from "next/link";

export default function Navbar() {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800">
      <nav className="max-w-5xl mx-auto px-4 h-16 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold text-white">
          LeMauvaisCoin.Be
        </Link>

        <ul className="flex items-center gap-6 text-sm font-medium text-slate-300">
          <li>
            <Link href="/" className="hover:text-white transition">
              Accueil
            </Link>
          </li>
          <li>
            <Link
              href="/catalog"
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition"
            >
              Annonces & Avis
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
