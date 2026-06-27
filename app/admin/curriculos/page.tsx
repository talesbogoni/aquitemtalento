import { getSession } from "@/app/lib/session";
import { queryAsUser } from "@/app/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";

const ESTADOS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const REGIMES = ["CLT","PJ","Freelance","Estágio","Outro"];
const MODALIDADES = ["Presencial","Remoto","Híbrido"];

type SP = Promise<{ q?: string; estado?: string; cargo?: string; regime?: string; modalidade?: string; de?: string; ate?: string }>;

export default async function AdminCurriculosPage({ searchParams }: { searchParams: SP }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const sp = await searchParams;
  const q          = sp.q?.trim() ?? "";
  const estado     = sp.estado ?? "";
  const cargo      = sp.cargo?.trim() ?? "";
  const regime     = sp.regime ?? "";
  const modalidade = sp.modalidade ?? "";
  const de         = sp.de ?? "";
  const ate        = sp.ate ?? "";

  const conds: string[] = ["c.deletado_em IS NULL", "pes.deletado_em IS NULL", "pf.deletado_em IS NULL"];
  const vals: unknown[] = [];

  if (q) {
    const n = vals.length + 1;
    conds.push(`(pes.nome_completo ILIKE $${n} OR pf.email ILIKE $${n})`);
    vals.push(`%${q}%`);
  }
  if (estado)     { conds.push(`pes.estado = $${vals.length + 1}`);                    vals.push(estado); }
  if (cargo)      { conds.push(`c.cargo_objetivo ILIKE $${vals.length + 1}`);           vals.push(`%${cargo}%`); }
  if (regime)     { conds.push(`c.regime = $${vals.length + 1}`);                      vals.push(regime); }
  if (modalidade) { conds.push(`c.modalidade = $${vals.length + 1}`);                  vals.push(modalidade); }
  if (de)         { conds.push(`pf.criado_em >= $${vals.length + 1}`);                 vals.push(de); }
  if (ate)        { conds.push(`pf.criado_em <= $${vals.length + 1}`);                 vals.push(ate + "T23:59:59"); }

  const curriculos = await queryAsUser<{
    curriculo_id: string; titulo_interno: string; cargo_objetivo: string | null;
    regime: string | null; modalidade: string | null; pretensao_min: number | null;
    nome_completo: string; email: string; telefone: string | null;
    cidade: string | null; estado: string | null; atualizado_em: Date; cadastrado_em: Date;
  }>(
    session.perfilId,
    `SELECT c.curriculo_id, c.titulo_interno, c.cargo_objetivo, c.regime, c.modalidade, c.pretensao_min,
            pes.nome_completo, pf.email, pes.telefone, pes.cidade, pes.estado,
            c.atualizado_em, pf.criado_em AS cadastrado_em
     FROM curriculo c
     JOIN pessoa pes ON pes.pessoa_id = c.pessoa_id
     JOIN perfil pf  ON pf.perfil_id  = pes.perfil_id
     WHERE ${conds.join(" AND ")}
     ORDER BY c.atualizado_em DESC
     LIMIT 500`,
    vals
  );

  const csvParams = new URLSearchParams();
  if (q) csvParams.set("q", q);
  if (estado) csvParams.set("estado", estado);
  if (cargo) csvParams.set("cargo", cargo);
  if (regime) csvParams.set("regime", regime);
  if (modalidade) csvParams.set("modalidade", modalidade);
  if (de) csvParams.set("de", de);
  if (ate) csvParams.set("ate", ate);
  const csvHref = `/api/admin/curriculos/csv?${csvParams.toString()}`;

  const hasFilters = !!(q || estado || cargo || regime || modalidade || de || ate);

  const inputCls = "h-9 px-3 text-sm rounded-lg border border-[rgba(27,46,34,0.2)] dark:border-[rgba(157,201,172,0.2)] bg-white dark:bg-[#1B2E22] text-[#2A2A2A] dark:text-[#F5F0E4] placeholder:text-[#8A9B90] dark:placeholder:text-[#6B8F73] focus:outline-none focus:ring-1 focus:ring-[#1A6B3A] dark:focus:ring-[#5AE082]";
  const selectCls = inputCls + " pr-8";

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-[#2A2A2A] dark:text-[#F5F0E4]">Currículos</h1>
          <p className="mt-0.5 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">
            {curriculos.length} resultado{curriculos.length !== 1 ? "s" : ""}
            {hasFilters ? " (com filtros)" : ""}
          </p>
        </div>
        <a
          href={csvHref}
          className="h-9 px-4 flex items-center gap-1.5 text-sm font-medium text-white dark:text-[#1B2E22] bg-[#1A6B3A] dark:bg-[#5AE082] hover:bg-[#155930] dark:hover:bg-[#4ACC72] rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          Exportar CSV
        </a>
      </div>

      {/* Filtros */}
      <form method="GET" action="/admin/curriculos"
        className="bg-white dark:bg-[#243B2C] rounded-2xl border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        <input
          name="q" defaultValue={q}
          placeholder="Nome ou e-mail..."
          className={inputCls + " sm:col-span-2 lg:col-span-1"}
        />
        <select name="estado" defaultValue={estado} className={selectCls}>
          <option value="">Todos os estados</option>
          {ESTADOS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
        </select>
        <input
          name="cargo" defaultValue={cargo}
          placeholder="Cargo objetivo..."
          className={inputCls}
        />
        <select name="regime" defaultValue={regime} className={selectCls}>
          <option value="">Qualquer regime</option>
          {REGIMES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <select name="modalidade" defaultValue={modalidade} className={selectCls}>
          <option value="">Qualquer modalidade</option>
          {MODALIDADES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <input type="date" name="de" defaultValue={de} className={inputCls + " flex-1"} title="Cadastro a partir de" />
          <span className="text-[#8A9B90] dark:text-[#6B8F73] text-xs">até</span>
          <input type="date" name="ate" defaultValue={ate} className={inputCls + " flex-1"} title="Cadastro até" />
        </div>
        <div className="flex gap-2">
          <button type="submit"
            className="h-9 px-4 bg-[#1A6B3A] dark:bg-[#5AE082] hover:bg-[#155930] dark:hover:bg-[#4ACC72] text-white dark:text-[#1B2E22] text-sm font-medium rounded-lg transition-colors">
            Filtrar
          </button>
          {hasFilters && (
            <Link href="/admin/curriculos"
              className="h-9 px-4 flex items-center border border-[rgba(27,46,34,0.2)] dark:border-[rgba(157,201,172,0.2)] text-[#5A6B60] dark:text-[#9DC9AC] text-sm rounded-lg hover:bg-[rgba(27,46,34,0.04)] dark:hover:bg-[rgba(157,201,172,0.08)] transition-colors">
              Limpar
            </Link>
          )}
        </div>
      </form>

      {/* Tabela */}
      <div className="bg-white dark:bg-[#243B2C] rounded-2xl border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[rgba(27,46,34,0.04)] dark:bg-[#1E3326] text-xs font-semibold text-[#5A6B60] dark:text-[#9DC9AC] uppercase tracking-wider">
                <th className="text-left px-5 py-3">Candidato</th>
                <th className="text-left px-5 py-3 hidden sm:table-cell">Currículo / Cargo</th>
                <th className="text-left px-5 py-3 hidden lg:table-cell">Regime / Modalidade</th>
                <th className="text-left px-5 py-3 hidden xl:table-cell">Cidade</th>
                <th className="text-right px-5 py-3 hidden lg:table-cell">Cadastro</th>
                <th className="text-center px-5 py-3">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(27,46,34,0.06)] dark:divide-[rgba(157,201,172,0.08)]">
              {curriculos.map((c) => (
                <tr key={c.curriculo_id} className="hover:bg-[rgba(27,46,34,0.04)] dark:hover:bg-[rgba(157,201,172,0.05)] transition-colors">
                  <td className="px-5 py-3">
                    <a
                      href={`/admin/curriculo/${c.curriculo_id}`}
                      className="font-medium text-[#2A2A2A] dark:text-[#F5F0E4] hover:text-[#1A6B3A] dark:hover:text-[#5AE082] transition-colors"
                    >
                      {c.nome_completo}
                    </a>
                    <div className="text-xs text-[#5A6B60] dark:text-[#9DC9AC]">{c.email}</div>
                    {c.telefone && <div className="text-xs text-[#8A9B90] dark:text-[#6B8F73]">{c.telefone}</div>}
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <div className="text-[#2A2A2A] dark:text-[#F5F0E4]">{c.titulo_interno}</div>
                    {c.cargo_objetivo && (
                      <div className="text-xs text-[#1A6B3A] dark:text-[#5AE082]">{c.cargo_objetivo}</div>
                    )}
                    {c.pretensao_min && (
                      <div className="text-xs text-[#8A9B90] dark:text-[#6B8F73]">
                        {c.pretensao_min.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell">
                    {c.regime && <span className="inline-block text-xs px-2 py-0.5 rounded bg-[rgba(26,107,58,0.1)] dark:bg-[rgba(90,224,130,0.12)] text-[#1A6B3A] dark:text-[#5AE082] mb-1">{c.regime}</span>}
                    {c.modalidade && <span className="block text-xs px-2 py-0.5 rounded bg-[rgba(157,201,172,0.2)] dark:bg-[rgba(157,201,172,0.15)] text-[#5A6B60] dark:text-[#9DC9AC] w-fit">{c.modalidade}</span>}
                  </td>
                  <td className="px-5 py-3 hidden xl:table-cell text-[#8A9B90] dark:text-[#6B8F73] text-xs">
                    {c.cidade && c.estado ? `${c.cidade}/${c.estado}` : c.cidade ?? c.estado ?? "—"}
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell text-right text-xs text-[#8A9B90] dark:text-[#6B8F73]">
                    {new Date(c.cadastrado_em).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <a
                      href={`/api/admin/curriculo/${c.curriculo_id}/pdf`}
                      target="_blank"
                      className="inline-flex items-center gap-1 h-7 px-3 text-xs font-medium text-white dark:text-[#1B2E22] bg-[#1A6B3A] dark:bg-[#5AE082] hover:bg-[#155930] dark:hover:bg-[#4ACC72] rounded-lg transition-colors"
                    >
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                      </svg>
                      PDF
                    </a>
                  </td>
                </tr>
              ))}
              {curriculos.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#5A6B60] dark:text-[#9DC9AC]">
                    Nenhum currículo encontrado com esses filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {curriculos.length === 500 && (
          <div className="px-5 py-3 border-t border-[rgba(27,46,34,0.08)] dark:border-[rgba(157,201,172,0.1)] text-xs text-[#8A9B90] dark:text-[#6B8F73] text-center">
            Mostrando os 500 mais recentes. Use os filtros para refinar.
          </div>
        )}
      </div>
    </div>
  );
}
