import { getSession } from "@/app/lib/session";
import Link from "next/link";
import SobreTabs from "@/app/components/SobreTabs";

export const metadata = { title: "Sobre — Aqui Tem Talento" };

export default async function SobrePage() {
  const session = await getSession();
  const isLoggedIn = !!session;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A]">
      <header className="bg-white dark:bg-[#1E293B] border-b border-gray-100 dark:border-gray-700">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1">
            <span className="text-lg font-bold font-display text-[#2563EB]">Aqui Tem</span>
            <span className="text-lg font-bold font-display text-[#111827] dark:text-white"> Talento</span>
          </Link>
          <Link
            href={isLoggedIn ? "/dashboard" : "/login"}
            className="text-sm text-[#2563EB] hover:underline font-medium"
          >
            {isLoggedIn ? "Voltar ao painel" : "Entrar"}
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <SobreTabs isLoggedIn={isLoggedIn} />
      </main>
    </div>
  );
}
