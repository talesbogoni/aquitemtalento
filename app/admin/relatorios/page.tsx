import { getSession } from "@/app/lib/session";
import { queryAsUser, queryOneAsUser } from "@/app/lib/db";
import { redirect } from "next/navigation";

export default async function AdminRelatoriosPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const [
    totaisRow,
    porEstado,
    topCargos,
    porRegime,
    porModalidade,
    porMes,
    semCurriculo,
  ] = await Promise.all([
    queryOneAsUser<{ candidatos: string; curriculos: string; com_curriculo: string; sem_curriculo: string }>(session.perfilId,
      `SELECT
         COUNT(DISTINCT p.perfil_id) FILTER (WHERE p.role = 'candidato')::text AS candidatos,
         COUNT(DISTINCT c.curriculo_id)::text AS curriculos,
         COUNT(DISTINCT pes.perfil_id) FILTER (WHERE c.curriculo_id IS NOT NULL)::text AS com_curriculo,
         COUNT(DISTINCT pes.perfil_id) FILTER (WHERE c.curriculo_id IS NULL AND p.role = 'candidato')::text AS sem_curriculo
       FROM perfil p
       LEFT JOIN pessoa pes ON pes.perfil_id = p.perfil_id AND pes.deletado_em IS NULL
       LEFT JOIN curriculo c ON c.pessoa_id = pes.pessoa_id AND c.deletado_em IS NULL
       WHERE p.deletado_em IS NULL`
    ),
    queryAsUser<{ estado: string; total: string }>(session.perfilId,
      `SELECT pes.estado, COUNT(DISTINCT p.perfil_id)::text AS total
       FROM pessoa pes
       JOIN perfil p ON p.perfil_id = pes.perfil_id AND p.role = 'candidato' AND p.deletado_em IS NULL
       WHERE pes.deletado_em IS NULL AND pes.estado IS NOT NULL
       GROUP BY pes.estado
       ORDER BY COUNT(DISTINCT p.perfil_id) DESC
       LIMIT 27`
    ),
    queryAsUser<{ cargo_objetivo: string; total: string }>(session.perfilId,
      `SELECT c.cargo_objetivo, COUNT(*)::text AS total
       FROM curriculo c
       WHERE c.deletado_em IS NULL AND c.cargo_objetivo IS NOT NULL AND c.cargo_objetivo <> ''
       GROUP BY c.cargo_objetivo
       ORDER BY COUNT(*) DESC
       LIMIT 20`
    ),
    queryAsUser<{ regime: string; total: string }>(session.perfilId,
      `SELECT c.regime, COUNT(*)::text AS total
       FROM curriculo c
       WHERE c.deletado_em IS NULL AND c.regime IS NOT NULL
       GROUP BY c.regime
       ORDER BY COUNT(*) DESC`
    ),
    queryAsUser<{ modalidade: string; total: string }>(session.perfilId,
      `SELECT c.modalidade, COUNT(*)::text AS total
       FROM curriculo c
       WHERE c.deletado_em IS NULL AND c.modalidade IS NOT NULL
       GROUP BY c.modalidade
       ORDER BY COUNT(*) DESC`
    ),
    queryAsUser<{ mes: string; total: string }>(session.perfilId,
      `SELECT TO_CHAR(DATE_TRUNC('month', p.criado_em), 'MM/YYYY') AS mes,
              COUNT(*)::text AS total
       FROM perfil p
       WHERE p.role = 'candidato' AND p.deletado_em IS NULL
         AND p.criado_em >= NOW() - INTERVAL '13 months'
       GROUP BY DATE_TRUNC('month', p.criado_em)
       ORDER BY DATE_TRUNC('month', p.criado_em)`
    ),
    queryAsUser<{ nome_completo: string; email: string; cadastrado_em: Date }>(session.perfilId,
      `SELECT pes.nome_completo, pf.email, pf.criado_em AS cadastrado_em
       FROM perfil pf
       JOIN pessoa pes ON pes.perfil_id = pf.perfil_id AND pes.deletado_em IS NULL
       LEFT JOIN curriculo c ON c.pessoa_id = pes.pessoa_id AND c.deletado_em IS NULL
       WHERE pf.role = 'candidato' AND pf.deletado_em IS NULL AND c.curriculo_id IS NULL
       ORDER BY pf.criado_em DESC
       LIMIT 50`
    ),
  ]);

  const totais = totaisRow ?? { candidatos: "0", curriculos: "0", com_curriculo: "0", sem_curriculo: "0" };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2A2A2A] dark:text-[#F5F0E4]">Relatórios</h1>
        <p className="mt-0.5 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">Visão analítica da plataforma</p>
      </div>

      {/* Cards de totais */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Candidatos" value={Number(totais.candidatos)} color="green" />
        <StatCard label="Currículos" value={Number(totais.curriculos)} color="green" />
        <StatCard label="Com currículo" value={Number(totais.com_curriculo)} color="mint" />
        <StatCard label="Sem currículo" value={Number(totais.sem_curriculo)} color="amber" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Cadastros por mês */}
        <Section title="Cadastros por mês" hint="Últimos 13 meses">
          {porMes.length === 0
            ? <Empty />
            : (
              <div className="space-y-1.5">
                {porMes.map((r) => {
                  const max = Math.max(...porMes.map(x => Number(x.total)));
                  const pct = max > 0 ? (Number(r.total) / max) * 100 : 0;
                  return (
                    <div key={r.mes} className="flex items-center gap-3">
                      <span className="text-xs text-[#5A6B60] dark:text-[#9DC9AC] w-16 shrink-0">{r.mes}</span>
                      <div className="flex-1 h-5 bg-[rgba(27,46,34,0.08)] dark:bg-[#1B2E22] rounded overflow-hidden">
                        <div
                          className="h-full bg-[#1A6B3A] dark:bg-[#5AE082] rounded transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#2A2A2A] dark:text-[#F5F0E4] w-6 text-right shrink-0">{r.total}</span>
                    </div>
                  );
                })}
              </div>
            )}
        </Section>

        {/* Por estado */}
        <Section title="Candidatos por estado">
          {porEstado.length === 0
            ? <Empty />
            : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                {porEstado.map((r) => (
                  <div key={r.estado} className="flex items-center justify-between gap-2">
                    <span className="text-sm text-[#5A6B60] dark:text-[#9DC9AC]">{r.estado}</span>
                    <span className="text-sm font-semibold text-[#2A2A2A] dark:text-[#F5F0E4]">{r.total}</span>
                  </div>
                ))}
              </div>
            )}
        </Section>

        {/* Regime */}
        <Section title="Regime de contratação">
          {porRegime.length === 0
            ? <Empty />
            : (
              <div className="space-y-2">
                {porRegime.map((r) => {
                  const max = Math.max(...porRegime.map(x => Number(x.total)));
                  const pct = max > 0 ? (Number(r.total) / max) * 100 : 0;
                  return (
                    <div key={r.regime} className="flex items-center gap-3">
                      <span className="text-sm text-[#5A6B60] dark:text-[#9DC9AC] w-24 shrink-0">{r.regime}</span>
                      <div className="flex-1 h-5 bg-[rgba(27,46,34,0.08)] dark:bg-[#1B2E22] rounded overflow-hidden">
                        <div className="h-full bg-[#9DC9AC] rounded" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-[#2A2A2A] dark:text-[#F5F0E4] w-6 text-right shrink-0">{r.total}</span>
                    </div>
                  );
                })}
              </div>
            )}
        </Section>

        {/* Modalidade */}
        <Section title="Modalidade de trabalho">
          {porModalidade.length === 0
            ? <Empty />
            : (
              <div className="space-y-2">
                {porModalidade.map((r) => {
                  const max = Math.max(...porModalidade.map(x => Number(x.total)));
                  const pct = max > 0 ? (Number(r.total) / max) * 100 : 0;
                  return (
                    <div key={r.modalidade} className="flex items-center gap-3">
                      <span className="text-sm text-[#5A6B60] dark:text-[#9DC9AC] w-24 shrink-0">{r.modalidade}</span>
                      <div className="flex-1 h-5 bg-[rgba(27,46,34,0.08)] dark:bg-[#1B2E22] rounded overflow-hidden">
                        <div className="h-full bg-[#1A6B3A] dark:bg-[#5AE082] rounded" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-[#2A2A2A] dark:text-[#F5F0E4] w-6 text-right shrink-0">{r.total}</span>
                    </div>
                  );
                })}
              </div>
            )}
        </Section>

      </div>

      {/* Top cargos */}
      <Section title="Cargos mais procurados" hint="Top 20">
        {topCargos.length === 0
          ? <Empty />
          : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {topCargos.map((r, i) => (
                <div key={i} className="flex items-center justify-between gap-2 bg-[rgba(27,46,34,0.04)] dark:bg-[#1E3326] rounded-lg px-3 py-2">
                  <span className="text-sm text-[#2A2A2A] dark:text-[#F5F0E4] truncate">{r.cargo_objetivo}</span>
                  <span className="text-xs font-bold bg-[rgba(26,107,58,0.1)] dark:bg-[rgba(90,224,130,0.12)] text-[#1A6B3A] dark:text-[#5AE082] rounded px-1.5 py-0.5 shrink-0">
                    {r.total}
                  </span>
                </div>
              ))}
            </div>
          )}
      </Section>

      {/* Sem currículo */}
      <Section title="Candidatos sem currículo" hint={`${semCurriculo.length} encontrado(s)`}>
        {semCurriculo.length === 0
          ? <p className="text-sm text-[#8A9B90] dark:text-[#6B8F73]">Todos os candidatos têm pelo menos um currículo.</p>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider">
                    <th className="text-left pb-2">Nome</th>
                    <th className="text-left pb-2">E-mail</th>
                    <th className="text-right pb-2">Cadastro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(27,46,34,0.06)] dark:divide-[rgba(157,201,172,0.08)]">
                  {semCurriculo.map((u, i) => (
                    <tr key={i}>
                      <td className="py-1.5 text-[#2A2A2A] dark:text-[#F5F0E4]">{u.nome_completo}</td>
                      <td className="py-1.5 text-[#5A6B60] dark:text-[#9DC9AC] text-xs">{u.email}</td>
                      <td className="py-1.5 text-right text-[#8A9B90] dark:text-[#6B8F73] text-xs">
                        {new Date(u.cadastrado_em).toLocaleDateString("pt-BR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </Section>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: "green" | "mint" | "amber" }) {
  const c = {
    green: "text-[#1A6B3A] dark:text-[#5AE082]",
    mint:  "text-[#5A6B60] dark:text-[#9DC9AC]",
    amber: "text-[#F59E0B]",
  };
  return (
    <div className="bg-white dark:bg-[#243B2C] rounded-2xl border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] p-5 shadow-sm">
      <div className={`text-3xl font-bold ${c[color]}`}>{value.toLocaleString("pt-BR")}</div>
      <div className="mt-1 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">{label}</div>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-[#243B2C] rounded-2xl border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] p-5 shadow-sm">
      <div className="flex items-baseline justify-between gap-2 mb-4">
        <h2 className="font-semibold text-[#2A2A2A] dark:text-[#F5F0E4]">{title}</h2>
        {hint && <span className="text-xs text-[#8A9B90] dark:text-[#6B8F73]">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Empty() {
  return <p className="text-sm text-[#8A9B90] dark:text-[#6B8F73]">Nenhum dado ainda.</p>;
}
