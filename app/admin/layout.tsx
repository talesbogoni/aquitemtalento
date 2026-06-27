import { getSession } from "@/app/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import AdminMobileMenu from "./AdminMobileMenu";
import ThemeToggle from "@/app/components/ThemeToggle";

export const metadata = { title: "Admin · Aqui Tem Talento" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/");

  return (
    <div className="min-h-screen bg-[#F5F0E4] dark:bg-[#111B16]">
      {/* Top bar — always dark Mata (brand identity) */}
      <header className="sticky top-0 z-50 bg-[#1B2E22] border-b border-[rgba(157,201,172,0.12)] shadow-sm relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">

          {/* Logo */}
          <Link href="/admin" className="flex items-center gap-2 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo_aquitemtalento.jpg" alt="" className="h-7 w-7 rounded-lg object-cover" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-0.5 rounded">
              Admin
            </span>
            <span className="text-sm font-semibold text-[#F5F0E4] hidden sm:inline">
              Aqui Tem Talento
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            <Link href="/admin" className="text-sm text-[#9DC9AC] hover:text-[#F5F0E4] hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">
              Visão Geral
            </Link>
            <Link href="/admin/curriculos" className="text-sm text-[#9DC9AC] hover:text-[#F5F0E4] hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">
              Currículos
            </Link>
            <Link href="/admin/relatorios" className="text-sm text-[#9DC9AC] hover:text-[#F5F0E4] hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">
              Relatórios
            </Link>
          </nav>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <Link href="/dashboard" className="text-xs text-[#9DC9AC] hover:text-[#F5F0E4] transition-colors">
              ← Meu painel
            </Link>
            <form action={logout}>
              <button type="submit" className="text-xs text-[#9DC9AC] hover:text-red-400 transition-colors">
                Sair
              </button>
            </form>
          </div>

          {/* Mobile hamburger */}
          <AdminMobileMenu />

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
