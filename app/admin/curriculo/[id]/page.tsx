import { notFound, redirect } from "next/navigation";
import { getSession } from "@/app/lib/session";
import { queryOneAsUser, queryAsUser } from "@/app/lib/db";
import Link from "next/link";

const MONTHS = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];

function toIso(raw: unknown): string {
  if (!raw) return "";
  const s = String(raw);
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(s);
  if (isNaN(d.getTime())) return "";
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
}

function fmtMesAno(raw: unknown): string {
  const iso = toIso(raw);
  if (!iso) return "";
  const [y, m] = iso.split("-");
  return `${MONTHS[parseInt(m) - 1]}/${y}`;
}

function fmtAno(raw: unknown): string {
  const iso = toIso(raw);
  return iso ? iso.substring(0, 4) : "";
}

export default async function AdminCurriculoViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const pid = session.perfilId;

  const row = await queryOneAsUser<{
    curriculo_id: string; titulo_interno: string; cargo_objetivo: string | null;
    resumo_profissional: string | null; pretensao_min: number | null;
    regime: string | null; modalidade: string | null; empresa_nome: string | null;
    pessoa_id: string; nome_completo: string; foto_url: string | null;
    telefone: string | null; whatsapp: string | null; instagram: string | null;
    linkedin: string | null; github: string | null; portfolio: string | null;
    cidade: string | null; estado: string | null; data_nascimento: unknown;
    logradouro: string | null; numero: string | null; complemento: string | null;
    bairro: string | null; cep: string | null; email: string | null;
  }>(
    pid,
    `SELECT c.curriculo_id, c.titulo_interno, c.cargo_objetivo, c.resumo_profissional,
            c.pretensao_min, c.regime, c.modalidade, c.empresa_nome,
            pes.pessoa_id, pes.nome_completo, pes.foto_url, pes.telefone, pes.whatsapp,
            pes.instagram, pes.linkedin, pes.github, pes.portfolio,
            pes.cidade, pes.estado, pes.data_nascimento, pes.logradouro, pes.numero,
            pes.complemento, pes.bairro, pes.cep, pf.email
     FROM curriculo c
     JOIN pessoa pes ON pes.pessoa_id = c.pessoa_id AND pes.deletado_em IS NULL
     JOIN perfil pf  ON pf.perfil_id  = pes.perfil_id AND pf.deletado_em IS NULL
     WHERE c.curriculo_id = $1 AND c.deletado_em IS NULL`,
    [id]
  );
  if (!row) notFound();

  const pessoaId = row.pessoa_id;

  const [experiencias, formacoes, voluntarios, idiomas, habilidades, cursos, referencias, todosCurriculos] =
    await Promise.all([
      queryAsUser<{ empresa: string; cargo: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        pid, "SELECT empresa, cargo, descricao, inicio, fim, atual FROM experiencia WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC", [pessoaId]
      ),
      queryAsUser<{ instituicao: string; curso: string; nivel: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        pid, "SELECT instituicao, curso, nivel, inicio, fim, atual FROM formacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC NULLS LAST", [pessoaId]
      ),
      queryAsUser<{ organizacao: string; funcao: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        pid, "SELECT organizacao, funcao, descricao, inicio, fim, atual FROM trabalho_voluntario WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC", [pessoaId]
      ),
      queryAsUser<{ nome: string; nivel: string }>(
        pid, "SELECT nome, nivel FROM idioma WHERE pessoa_id = $1 ORDER BY nome", [pessoaId]
      ),
      queryAsUser<{ nome: string; categoria: string | null }>(
        pid, "SELECT nome, categoria FROM habilidade WHERE pessoa_id = $1 ORDER BY categoria NULLS LAST, nome", [pessoaId]
      ),
      queryAsUser<{ nome: string; instituicao: string | null; data_conclusao: unknown }>(
        pid, "SELECT nome, instituicao, data_conclusao FROM curso_certificacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY data_conclusao DESC NULLS LAST", [pessoaId]
      ),
      queryAsUser<{ nome: string; cargo: string | null; empresa: string | null; telefone: string | null; email: string | null }>(
        pid, "SELECT nome, cargo, empresa, telefone, email FROM referencia_profissional WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY nome", [pessoaId]
      ),
      queryAsUser<{ curriculo_id: string; titulo_interno: string; cargo_objetivo: string | null; atualizado_em: Date }>(
        pid, "SELECT curriculo_id, titulo_interno, cargo_objetivo, atualizado_em FROM curriculo WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atualizado_em DESC", [pessoaId]
      ),
    ]);

  const habilidadesPorCategoria: Record<string, string[]> = {};
  for (const h of habilidades) {
    const cat = h.categoria ?? "Outras";
    if (!habilidadesPorCategoria[cat]) habilidadesPorCategoria[cat] = [];
    habilidadesPorCategoria[cat].push(h.nome);
  }

  const enderecoPartes: string[] = [];
  if (row.logradouro) {
    let linha = row.logradouro;
    if (row.numero) linha += `, ${row.numero}`;
    if (row.complemento) linha += ` ${row.complemento}`;
    enderecoPartes.push(linha);
  }
  if (row.bairro) enderecoPartes.push(row.bairro);
  if (row.cep) enderecoPartes.push(`CEP ${row.cep}`);
  const cidadeEstado = [row.cidade, row.estado].filter(Boolean).join(" — ");
  if (cidadeEstado) enderecoPartes.push(cidadeEstado);
  const enderecoFmt = enderecoPartes.join(" · ");

  const contatos: string[] = [];
  if (row.email) contatos.push(row.email);
  if (row.telefone) contatos.push(row.telefone);
  if (row.whatsapp && row.whatsapp !== row.telefone) contatos.push(`WhatsApp: ${row.whatsapp}`);
  if (row.instagram) contatos.push(row.instagram.startsWith("@") ? row.instagram : `@${row.instagram}`);
  if (row.linkedin) contatos.push(row.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, "linkedin.com/in/"));
  if (row.github) contatos.push(row.github.replace(/^https?:\/\/(www\.)?github\.com\//, "github.com/"));
  if (row.portfolio) contatos.push(row.portfolio.replace(/^https?:\/\//, ""));

  const dataNasc = (() => {
    const iso = toIso(row.data_nascimento);
    if (!iso) return null;
    const [y, m, dd] = iso.split("-");
    return `${dd}/${m}/${y}`;
  })();

  const pretensao = row.pretensao_min
    ? row.pretensao_min.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
    : null;

  const cargoTitle = row.cargo_objetivo || row.titulo_interno;

  const S = (title: string) => (
    <div className="flex items-center gap-3 mb-3 mt-6">
      <h2 className="text-xs font-bold uppercase tracking-widest text-[#1A6B3A] whitespace-nowrap">{title}</h2>
      <div className="flex-1 h-px bg-[#1A6B3A]/30" />
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Seletor de currículo */}
      {todosCurriculos.length > 1 && (
        <div className="bg-white dark:bg-[#243B2C] border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.1)] rounded-xl px-4 py-3">
          <p className="text-xs text-[#5A6B60] dark:text-[#9DC9AC] mb-2">Currículos deste candidato:</p>
          <div className="flex flex-wrap gap-2">
            {todosCurriculos.map((c) => (
              <Link
                key={c.curriculo_id}
                href={`/admin/curriculo/${c.curriculo_id}`}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  c.curriculo_id === id
                    ? "bg-[#1A6B3A] text-white font-medium"
                    : "bg-[rgba(27,46,34,0.04)] dark:bg-[#1B2E22] text-[#5A6B60] dark:text-[#9DC9AC] hover:text-[#2A2A2A] dark:hover:text-[#F5F0E4] hover:bg-[rgba(26,107,58,0.1)] dark:hover:bg-[rgba(90,224,130,0.1)] border border-[rgba(27,46,34,0.12)] dark:border-[rgba(157,201,172,0.15)]"
                }`}
              >
                {c.cargo_objetivo || c.titulo_interno}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <Link href="/admin/curriculos" className="text-sm text-[#5A6B60] dark:text-[#9DC9AC] hover:text-[#2A2A2A] dark:hover:text-[#F5F0E4] transition-colors">
            ← Currículos
          </Link>
          <h1 className="text-xl font-semibold text-[#2A2A2A] dark:text-[#F5F0E4] mt-0.5">{row.nome_completo}</h1>
          <p className="text-sm text-[#5A6B60] dark:text-[#9DC9AC]">{cargoTitle}</p>
        </div>
        <a
          href={`/api/admin/curriculo/${id}/pdf`}
          target="_blank"
          className="h-9 px-4 text-sm text-white dark:text-[#1B2E22] bg-[#1A6B3A] dark:bg-[#5AE082] hover:bg-[#155930] dark:hover:bg-[#4ACC72] rounded-lg flex items-center gap-1.5 transition-colors shrink-0"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          Baixar PDF
        </a>
      </div>

      {/* CV card */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-8 py-7 text-[#111827]">

          {/* Cabeçalho */}
          <div className="flex items-start gap-5 mb-2">
            {row.foto_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={row.foto_url} alt={row.nome_completo}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#1A6B3A] shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-[#1A6B3A] leading-tight">{cargoTitle}</h1>
              <p className="text-lg font-semibold text-[#111827] mt-1">{row.nome_completo}</p>
              {dataNasc && <p className="text-xs text-gray-500 mt-1">Nascimento: {dataNasc}</p>}
              {contatos.length > 0 && (
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{contatos.join("  ·  ")}</p>
              )}
              {enderecoFmt && <p className="text-xs text-gray-400 mt-0.5">{enderecoFmt}</p>}
            </div>
          </div>

          {/* Vaga */}
          {(row.empresa_nome || pretensao || row.regime || row.modalidade) && (
            <>{S("Vaga")}
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {row.empresa_nome && (
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Empresa</span>
                  <p className="text-gray-800">{row.empresa_nome}</p>
                </div>
              )}
              {pretensao && (
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pretensão salarial</span>
                  <p className="text-gray-800">{pretensao}</p>
                </div>
              )}
              {row.regime && (
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Regime</span>
                  <p className="text-gray-800">{row.regime}</p>
                </div>
              )}
              {row.modalidade && (
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Modalidade</span>
                  <p className="text-gray-800">{row.modalidade}</p>
                </div>
              )}
            </div></>
          )}

          {/* Resumo */}
          {row.resumo_profissional && (
            <>{S("Resumo Profissional")}
            <p className="text-sm text-gray-700 leading-relaxed">{row.resumo_profissional}</p></>
          )}

          {/* Experiência */}
          {experiencias.length > 0 && (
            <>{S("Experiência Profissional")}
            <div className="space-y-4">
              {experiencias.map((e, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900">{e.cargo}</p>
                    <p className="text-xs text-gray-500 whitespace-nowrap">
                      {fmtMesAno(e.inicio)} — {e.atual ? "Presente" : fmtMesAno(e.fim)}
                    </p>
                  </div>
                  <p className="text-xs text-[#1A6B3A] font-medium">{e.empresa}</p>
                  {e.descricao && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{e.descricao}</p>}
                </div>
              ))}
            </div></>
          )}

          {/* Escolaridade */}
          {formacoes.length > 0 && (
            <>{S("Escolaridade")}
            <div className="space-y-3">
              {formacoes.map((f, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900">{f.curso}</p>
                    <p className="text-xs text-gray-500 whitespace-nowrap">
                      {fmtAno(f.inicio)}{f.inicio && (f.fim || f.atual) ? " — " : ""}
                      {f.atual ? "Cursando" : fmtAno(f.fim)}
                    </p>
                  </div>
                  <p className="text-xs text-[#1A6B3A] font-medium">
                    {f.instituicao}{f.nivel ? ` · ${f.nivel}` : ""}
                  </p>
                </div>
              ))}
            </div></>
          )}

          {/* Trabalho Voluntário */}
          {voluntarios.length > 0 && (
            <>{S("Trabalho Voluntário")}
            <div className="space-y-3">
              {voluntarios.map((v, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900">{v.funcao}</p>
                    <p className="text-xs text-gray-500 whitespace-nowrap">
                      {fmtMesAno(v.inicio)} — {v.atual ? "Presente" : fmtMesAno(v.fim)}
                    </p>
                  </div>
                  <p className="text-xs text-[#1A6B3A] font-medium">{v.organizacao}</p>
                  {v.descricao && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{v.descricao}</p>}
                </div>
              ))}
            </div></>
          )}

          {/* Habilidades */}
          {habilidades.length > 0 && (
            <>{S("Habilidades")}
            <div className="space-y-1">
              {Object.entries(habilidadesPorCategoria)
                .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
                .map(([cat, items]) => (
                  <p key={cat} className="text-xs text-gray-700 leading-relaxed">
                    <span className="font-semibold">{cat}:</span>{" "}
                    <span className="text-gray-600">{items.join(", ")}</span>
                  </p>
                ))}
            </div></>
          )}

          {/* Idiomas */}
          {idiomas.length > 0 && (
            <>{S("Idiomas")}
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {idiomas.map((lang, i) => (
                <p key={i} className="text-sm text-gray-700">
                  <span className="font-medium">{lang.nome}</span>
                  {lang.nivel ? <span className="text-gray-500"> · {lang.nivel}</span> : ""}
                </p>
              ))}
            </div></>
          )}

          {/* Cursos */}
          {cursos.length > 0 && (
            <>{S("Cursos e Certificações")}
            <div className="space-y-1.5">
              {cursos.map((c, i) => (
                <div key={i} className="flex justify-between items-baseline gap-2 flex-wrap">
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{c.nome}</span>
                    {c.instituicao ? <span className="text-gray-500 text-xs"> · {c.instituicao}</span> : ""}
                  </p>
                  {!!c.data_conclusao && (
                    <p className="text-xs text-gray-500 whitespace-nowrap">{fmtAno(c.data_conclusao)}</p>
                  )}
                </div>
              ))}
            </div></>
          )}

          {/* Referências */}
          {referencias.length > 0 && (
            <>{S("Referências")}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
              {referencias.map((r, i) => (
                <div key={i}>
                  <p className="text-sm font-semibold text-gray-900">{r.nome}</p>
                  {(r.cargo || r.empresa) && (
                    <p className="text-xs text-gray-600">{[r.cargo, r.empresa].filter(Boolean).join(" · ")}</p>
                  )}
                  {r.telefone && <p className="text-xs text-gray-500">{r.telefone}</p>}
                  {r.email && <p className="text-xs text-gray-500">{r.email}</p>}
                </div>
              ))}
            </div></>
          )}

        </div>
      </div>
    </div>
  );
}
