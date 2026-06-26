import { getSession } from "@/app/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import AdminMobileMenu from "./AdminMobileMenu";

export const metadata = { title: "Admin · Aqui Tem Talento" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/");

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A]">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-[#1E293B] border-b border-[#334155] shadow-sm relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">

          {/* Logo */}
          <Link href="/admin" className="flex items-center gap-2 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo_aquitemtalento.jpg" alt="" className="h-7 w-7 rounded-lg object-cover" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-0.5 rounded">
              Admin
            </span>
            <span className="text-sm font-semibold text-white hidden sm:inline">
              Aqui Tem Talento
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            <Link href="/admin" className="text-sm text-gray-300 hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">
              Visão Geral
            </Link>
            <Link href="/admin/curriculos" className="text-sm text-gray-300 hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">
              Currículos
            </Link>
            <Link href="/admin/relatorios" className="text-sm text-gray-300 hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">
              Relatórios
            </Link>
          </nav>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link href="/dashboard" className="text-xs text-gray-400 hover:text-gray-200 transition-colors">
              ← Meu painel
            </Link>
            <form action={logout}>
              <button type="submit" className="text-xs text-gray-400 hover:text-red-400 transition-colors">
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
