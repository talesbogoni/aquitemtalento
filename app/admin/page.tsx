import { queryAsUser, queryOneAsUser } from "@/app/lib/db";
import { getSession } from "@/app/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";

type SP = Promise<{ q?: string }>;

export default async function AdminPage({ searchParams }: { searchParams: SP }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [totalRow, curriculosRow, newUsersRow] = await Promise.all([
    queryOneAsUser<{ count: string }>(session.perfilId, "SELECT COUNT(*)::text AS count FROM perfil WHERE role = 'candidato' AND deletado_em IS NULL"),
    queryOneAsUser<{ count: string }>(session.perfilId, "SELECT COUNT(*)::text AS count FROM curriculo WHERE deletado_em IS NULL"),
    queryOneAsUser<{ count: string }>(session.perfilId, "SELECT COUNT(*)::text AS count FROM perfil WHERE role = 'candidato' AND criado_em >= $1 AND deletado_em IS NULL", [oneWeekAgo]),
  ]);

  const userConds: string[] = ["p.deletado_em IS NULL"];
  const userVals: unknown[] = [];
  if (q) {
    userConds.push(`pes.nome_completo ILIKE $${userVals.length + 1}`);
    userVals.push(`%${q}%`);
  }

  const recentUsers = await queryAsUser<{
    perfil_id: string;
    nome_completo: string;
    email: string;
    role: string;
    total_curriculos: string;
    cadastrado_em: Date;
    ultimo_curriculo_id: string | null;
    foto_url: string | null;
  }>(
    session.perfilId,
    `SELECT
       p.perfil_id,
       pes.nome_completo,
       p.email,
       p.role,
       pes.foto_url,
       COUNT(c.curriculo_id)::text AS total_curriculos,
       p.criado_em AS cadastrado_em,
       (SELECT c2.curriculo_id
        FROM curriculo c2
        WHERE c2.pessoa_id = pes.pessoa_id AND c2.deletado_em IS NULL
        ORDER BY c2.atualizado_em DESC
        LIMIT 1) AS ultimo_curriculo_id
     FROM perfil p
     LEFT JOIN pessoa pes ON pes.perfil_id = p.perfil_id AND pes.deletado_em IS NULL
     LEFT JOIN curriculo c ON c.pessoa_id = pes.pessoa_id AND c.deletado_em IS NULL
     WHERE ${userConds.join(" AND ")}
     GROUP BY p.perfil_id, pes.nome_completo, pes.pessoa_id, pes.foto_url
     ORDER BY pes.nome_completo ASC NULLS LAST
     LIMIT 200`,
    userVals
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2A2A2A] dark:text-[#F5F0E4]">Visão Geral</h1>
        <p className="mt-1 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">Dados da plataforma Aqui Tem Talento</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total de candidatos" value={Number(totalRow?.count ?? 0)} color="green" />
        <StatCard label="Total de currículos" value={Number(curriculosRow?.count ?? 0)} color="green" />
        <StatCard label="Novos esta semana" value={Number(newUsersRow?.count ?? 0)} color="amber" />
      </div>

      <div className="bg-white dark:bg-[#243B2C] rounded-2xl border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[rgba(27,46,34,0.08)] dark:border-[rgba(157,201,172,0.1)]">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-semibold text-[#2A2A2A] dark:text-[#F5F0E4]">
              Usuários
              <span className="ml-2 text-xs font-normal text-[#5A6B60] dark:text-[#9DC9AC]">{recentUsers.length} encontrado{recentUsers.length !== 1 ? "s" : ""}</span>
            </h2>
            <form method="GET" action="/admin" className="flex items-center gap-2">
              <input
                name="q"
                defaultValue={q}
                placeholder="Buscar por nome..."
                className="h-8 px-3 text-sm rounded-lg border border-[rgba(27,46,34,0.2)] dark:border-[rgba(157,201,172,0.2)] bg-white dark:bg-[#1B2E22] text-[#2A2A2A] dark:text-[#F5F0E4] placeholder:text-[#8A9B90] dark:placeholder:text-[#6B8F73] focus:outline-none focus:ring-1 focus:ring-[#1A6B3A] dark:focus:ring-[#5AE082] w-44 sm:w-56"
              />
              <button type="submit" className="h-8 px-3 text-sm bg-[#1A6B3A] dark:bg-[#5AE082] text-white dark:text-[#1B2E22] font-medium rounded-lg hover:bg-[#155930] dark:hover:bg-[#4ACC72] transition-colors">
                Buscar
              </button>
              {q && (
                <Link href="/admin" className="h-8 px-3 flex items-center text-sm text-[#5A6B60] dark:text-[#9DC9AC] border border-[rgba(27,46,34,0.2)] dark:border-[rgba(157,201,172,0.2)] rounded-lg hover:bg-[rgba(27,46,34,0.04)] dark:hover:bg-[rgba(157,201,172,0.08)] transition-colors">
                  Limpar
                </Link>
              )}
            </form>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[rgba(27,46,34,0.04)] dark:bg-[#1E3326]">
                <th className="text-left px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider">Usuário</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider">Tipo</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider hidden md:table-cell">Currículos</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider hidden lg:table-cell">Cadastro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(27,46,34,0.06)] dark:divide-[rgba(157,201,172,0.08)]">
              {recentUsers.map((u) => (
                <tr key={u.perfil_id} className="hover:bg-[rgba(27,46,34,0.04)] dark:hover:bg-[rgba(157,201,172,0.05)] transition-colors">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      {u.foto_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={u.foto_url} alt={u.nome_completo ?? ""} className="w-8 h-8 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[rgba(26,107,58,0.1)] dark:bg-[rgba(90,224,130,0.12)] flex items-center justify-center text-sm font-semibold text-[#1A6B3A] dark:text-[#5AE082] shrink-0">
                          {(u.nome_completo ?? u.email)[0].toUpperCase()}
                        </div>
                      )}
                      {u.ultimo_curriculo_id ? (
                        <a
                          href={`/admin/curriculo/${u.ultimo_curriculo_id}`}
                          target="_blank"
                          className="font-medium text-[#1A6B3A] dark:text-[#5AE082] hover:text-[#155930] dark:hover:text-[#4ACC72] truncate max-w-[180px] block transition-colors"
                        >
                          {u.nome_completo ?? "—"}
                        </a>
                      ) : (
                        <span className="font-medium text-[#2A2A2A] dark:text-[#F5F0E4] truncate max-w-[180px] block">
                          {u.nome_completo ?? "—"}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-center"><RoleBadge role={u.role} /></td>
                  <td className="px-6 py-3 text-center text-[#5A6B60] dark:text-[#9DC9AC] hidden md:table-cell">{u.total_curriculos}</td>
                  <td className="px-6 py-3 text-right text-[#8A9B90] dark:text-[#6B8F73] text-xs hidden lg:table-cell">
                    {new Date(u.cadastrado_em).toLocaleDateString("pt-BR")}
                  </td>
                </tr>
              ))}
              {recentUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-[#5A6B60] dark:text-[#9DC9AC]">
                    {q ? "Nenhum usuário encontrado com esse nome." : "Nenhum usuário ainda."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: "green" | "amber" }) {
  const colors = {
    green: "text-[#1A6B3A] dark:text-[#5AE082]",
    amber: "text-[#F59E0B]",
  };
  return (
    <div className="bg-white dark:bg-[#243B2C] rounded-2xl border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] p-5 shadow-sm">
      <div className={`text-3xl font-bold ${colors[color]}`}>{value}</div>
      <div className="mt-1 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">{label}</div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  if (role === "admin") {
    return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Admin</span>;
  }
  return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-[rgba(27,46,34,0.08)] text-[#5A6B60] dark:bg-[rgba(157,201,172,0.12)] dark:text-[#9DC9AC]">Candidato</span>;
}
