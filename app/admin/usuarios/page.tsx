import { getSession } from "@/app/lib/session";
import { queryAsUser } from "@/app/lib/db";
import { redirect } from "next/navigation";

export default async function AdminUsuariosPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const users = await queryAsUser<{
    perfil_id: string;
    nome_completo: string | null;
    email: string;
    role: string;
    telefone: string | null;
    cidade: string | null;
    estado: string | null;
    total_curriculos: string;
    total_vagas: string;
    cadastrado_em: Date;
  }>(
    session.perfilId,
    `SELECT
       p.perfil_id,
       pes.nome_completo,
       p.email,
       p.role,
       pes.telefone,
       pes.cidade,
       pes.estado,
       COUNT(DISTINCT c.curriculo_id)::text AS total_curriculos,
       COUNT(DISTINCT v.vaga_id)::text      AS total_vagas,
       p.criado_em AS cadastrado_em
     FROM perfil p
     LEFT JOIN pessoa pes ON pes.perfil_id = p.perfil_id AND pes.deletado_em IS NULL
     LEFT JOIN curriculo c ON c.pessoa_id = pes.pessoa_id AND c.deletado_em IS NULL
     LEFT JOIN vaga v      ON v.pessoa_id = pes.pessoa_id AND v.deletado_em IS NULL
     WHERE p.deletado_em IS NULL
     GROUP BY p.perfil_id, pes.nome_completo, pes.telefone, pes.cidade, pes.estado
     ORDER BY p.criado_em DESC`
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2A2A2A] dark:text-[#F5F0E4]">Usuários</h1>
        <p className="mt-1 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">
          {users.length} usuário{users.length !== 1 ? "s" : ""} cadastrado{users.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="bg-white dark:bg-[#243B2C] rounded-2xl border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[rgba(27,46,34,0.04)] dark:bg-[#1E3326]">
                <th className="text-left px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider">Nome</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider hidden sm:table-cell">Email</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider">Tipo</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider hidden md:table-cell">Currículos</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider hidden md:table-cell">Vagas</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider hidden lg:table-cell">Cidade</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider hidden xl:table-cell">Cadastro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(27,46,34,0.06)] dark:divide-[rgba(157,201,172,0.08)]">
              {users.map((u) => (
                <tr key={u.perfil_id} className="hover:bg-[rgba(27,46,34,0.04)] dark:hover:bg-[rgba(157,201,172,0.05)] transition-colors">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[rgba(26,107,58,0.1)] dark:bg-[rgba(90,224,130,0.12)] flex items-center justify-center text-sm font-semibold text-[#1A6B3A] dark:text-[#5AE082] shrink-0">
                        {(u.nome_completo ?? u.email)[0].toUpperCase()}
                      </div>
                      <span className="font-medium text-[#2A2A2A] dark:text-[#F5F0E4]">{u.nome_completo ?? "—"}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-[#5A6B60] dark:text-[#9DC9AC] hidden sm:table-cell">{u.email}</td>
                  <td className="px-6 py-3 text-center">
                    {u.role === "admin"
                      ? <span className="inline-flex px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Admin</span>
                      : <span className="inline-flex px-2 py-0.5 rounded text-xs font-semibold bg-[rgba(27,46,34,0.08)] text-[#5A6B60] dark:bg-[rgba(157,201,172,0.12)] dark:text-[#9DC9AC]">Candidato</span>
                    }
                  </td>
                  <td className="px-6 py-3 text-center text-[#5A6B60] dark:text-[#9DC9AC] hidden md:table-cell">{u.total_curriculos}</td>
                  <td className="px-6 py-3 text-center text-[#5A6B60] dark:text-[#9DC9AC] hidden md:table-cell">{u.total_vagas}</td>
                  <td className="px-6 py-3 text-[#5A6B60] dark:text-[#9DC9AC] hidden lg:table-cell">
                    {u.cidade && u.estado ? `${u.cidade}/${u.estado}` : u.cidade ?? "—"}
                  </td>
                  <td className="px-6 py-3 text-right text-[#8A9B90] dark:text-[#6B8F73] text-xs hidden xl:table-cell">
                    {new Date(u.cadastrado_em).toLocaleString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
