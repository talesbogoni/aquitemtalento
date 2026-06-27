import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/session";
import { queryOneAsUser } from "@/app/lib/db";
import Link from "next/link";
import ThemeToggle from "@/app/components/ThemeToggle";
import DashboardMenu from "@/app/components/DashboardMenu";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "admin") redirect("/admin");

  const pessoa = await queryOneAsUser<{ nome_completo: string; foto_url: string | null }>(
    session.perfilId,
    "SELECT nome_completo, foto_url FROM pessoa WHERE perfil_id = $1 AND deletado_em IS NULL",
    [session.perfilId]
  );

  if (!pessoa) redirect("/login");

  const firstName = pessoa.nome_completo.split(" ")[0];

  return (
    <div className="min-h-screen bg-[#F5F0E4] dark:bg-[#1B2E22] flex flex-col">
      <header className="sticky top-0 z-50 bg-white dark:bg-[#243B2C] border-b border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo_aquitemtalento.jpg" alt="" className="h-8 w-8 rounded-xl object-cover" />
            <span className="text-lg font-bold font-display text-[#2A2A2A] dark:text-[#F5F0E4]">Aqui Tem</span>
            <span className="text-lg font-bold font-display text-[#1A6B3A] dark:text-[#5AE082]">Talento</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <DashboardMenu firstName={firstName} fotoUrl={pessoa.foto_url} />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        {children}
      </main>

      <footer className="border-t border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] bg-white dark:bg-[#243B2C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8A9B90] dark:text-[#6B8F73]">
          <span>© {new Date().getFullYear()} Aqui Tem Talento. Todos os direitos reservados.</span>
          <div className="flex items-center gap-4">
            <Link href="/termos" className="hover:text-[#1A6B3A] dark:hover:text-[#5AE082] transition-colors">Termos de Uso</Link>
            <a
              href="https://instagram.com/aquitemtalento.oficial"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-[#1A6B3A] dark:hover:text-[#5AE082] transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              @aquitemtalento.oficial
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
