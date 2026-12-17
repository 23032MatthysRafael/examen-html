import { type ReactNode } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type LayoutProps = {
  children: ReactNode;
};

export default function RootLayout(props: LayoutProps) {
  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <Navbar />
        <main className="flex-1">{props.children}</main>
        <Footer />
      </body>
    </html>
  );
}