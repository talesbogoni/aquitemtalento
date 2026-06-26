import { redirect, notFound } from "next/navigation";
import { getSession } from "@/app/lib/session";
import { queryOneAsUser, queryAsUser } from "@/app/lib/db";
import PrintButton from "./PrintButton";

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

export default async function CurriculoPdfPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const pessoa = await queryOneAsUser<{
    pessoa_id: string; nome_completo: string; foto_url: string | null;
    telefone: string | null; whatsapp: string | null; instagram: string | null;
    linkedin: string | null; github: string | null; portfolio: string | null;
    cidade: string | null; estado: string | null; data_nascimento: string | null;
    logradouro: string | null; numero: string | null; complemento: string | null;
    bairro: string | null; cep: string | null; email: string | null;
  }>(
    session.perfilId,
    `SELECT p.*, pf.email
     FROM pessoa p
     JOIN perfil pf ON pf.perfil_id = p.perfil_id
     WHERE p.perfil_id = $1 AND p.deletado_em IS NULL`,
    [session.perfilId]
  );
  if (!pessoa) redirect("/login");

  const curriculo = await queryOneAsUser<{
    curriculo_id: string; titulo_interno: string; cargo_objetivo: string | null;
    resumo_profissional: string | null; pretensao_min: number | null;
    regime: string | null; modalidade: string | null;
    empresa_nome: string | null; email_envio: string | null;
  }>(
    session.perfilId,
    "SELECT * FROM curriculo WHERE curriculo_id = $1 AND pessoa_id = $2 AND deletado_em IS NULL",
    [id, pessoa.pessoa_id]
  );
  if (!curriculo) notFound();

  const [experiencias, formacoes, voluntarios, idiomas, habilidades, cursos, referencias] =
    await Promise.all([
      queryAsUser<{ empresa: string; cargo: string; descricao: string | null; inicio: string; fim: string | null; atual: boolean }>(
        session.perfilId,
        "SELECT empresa, cargo, descricao, inicio, fim, atual FROM experiencia WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC",
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ instituicao: string; curso: string; nivel: string | null; inicio: string | null; fim: string | null; atual: boolean }>(
        session.perfilId,
        "SELECT instituicao, curso, nivel, inicio, fim, atual FROM formacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC NULLS LAST",
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ organizacao: string; funcao: string; descricao: string | null; inicio: string; fim: string | null; atual: boolean }>(
        session.perfilId,
        "SELECT organizacao, funcao, descricao, inicio, fim, atual FROM trabalho_voluntario WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC",
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; nivel: string }>(
        session.perfilId,
        "SELECT nome, nivel FROM idioma WHERE pessoa_id = $1 ORDER BY nome",
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; categoria: string | null }>(
        session.perfilId,
        "SELECT nome, categoria FROM habilidade WHERE pessoa_id = $1 ORDER BY categoria NULLS LAST, nome",
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; instituicao: string | null; data_conclusao: string | null }>(
        session.perfilId,
        "SELECT nome, instituicao, data_conclusao FROM curso_certificacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY data_conclusao DESC NULLS LAST",
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; cargo: string | null; empresa: string | null; telefone: string | null; email: string | null }>(
        session.perfilId,
        "SELECT nome, cargo, empresa, telefone, email FROM referencia_profissional WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY nome",
        [pessoa.pessoa_id]
      ),
    ]);

  const habilidadesPorCategoria: Record<string, string[]> = {};
  for (const h of habilidades) {
    const cat = h.categoria ?? "Outras";
    if (!habilidadesPorCategoria[cat]) habilidadesPorCategoria[cat] = [];
    habilidadesPorCategoria[cat].push(h.nome);
  }

  // Endereço completo
  const enderecoPartes: string[] = [];
  if (pessoa.logradouro) {
    let linha = pessoa.logradouro;
    if (pessoa.numero) linha += `, ${pessoa.numero}`;
    if (pessoa.complemento) linha += ` ${pessoa.complemento}`;
    enderecoPartes.push(linha);
  }
  if (pessoa.bairro) enderecoPartes.push(pessoa.bairro);
  if (pessoa.cep) enderecoPartes.push(`CEP ${pessoa.cep}`);
  const cidadeEstado = [pessoa.cidade, pessoa.estado].filter(Boolean).join(" — ");
  if (cidadeEstado) enderecoPartes.push(cidadeEstado);
  const enderecoFmt = enderecoPartes.join(" · ");

  const contatos: string[] = [];
  if (pessoa.email) contatos.push(pessoa.email);
  if (pessoa.telefone) contatos.push(pessoa.telefone);
  if (pessoa.whatsapp && pessoa.whatsapp !== pessoa.telefone) contatos.push(`WhatsApp: ${pessoa.whatsapp}`);
  if (pessoa.instagram) contatos.push(pessoa.instagram.startsWith("@") ? pessoa.instagram : `@${pessoa.instagram}`);
  if (pessoa.linkedin) contatos.push(pessoa.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, "linkedin.com/in/"));
  if (pessoa.github) contatos.push(pessoa.github.replace(/^https?:\/\/(www\.)?github\.com\//, "github.com/"));
  if (pessoa.portfolio) contatos.push(pessoa.portfolio.replace(/^https?:\/\//, ""));

  const dataNasc = (() => {
    const iso = toIso(pessoa.data_nascimento);
    if (!iso) return null;
    const [y, m, dd] = iso.split("-");
    return `${dd}/${m}/${y}`;
  })();

  const pretensao = curriculo.pretensao_min
    ? curriculo.pretensao_min.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
    : null;

  const sectionTitle = (title: string) => (
    <div className="pdf-section-title flex items-center gap-3 mb-3 mt-6 print:mt-5">
      <h2 className="text-xs font-bold uppercase tracking-widest text-[#2563EB] print:text-[#1a4cb0] whitespace-nowrap">{title}</h2>
      <div className="flex-1 h-px bg-[#2563EB]/30 print:bg-[#1a4cb0]/30" />
    </div>
  );

  return (
    <>
      <style>{`
        @media print {
          /* 22mm bottom margin = space for the fixed footer; content never flows there */
          @page { margin: 12mm 14mm 22mm 14mm; size: A4 portrait; }
          html, body { background: white !important; color: black !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }

          /* Footer pinned inside the 22mm bottom margin on every page */
          .pdf-footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            background: white;
            padding: 5px 0 3px;
            border-top: 1px solid #e5e7eb;
            margin: 0 !important;
          }

          /* Section heading always stays attached to its first item */
          .pdf-section-title { break-after: avoid; page-break-after: avoid; }

          /* Each section item is kept whole — no mid-item page breaks */
          .pdf-item { break-inside: avoid; page-break-inside: avoid; }

          /* Widow / orphan control for descriptions */
          p { orphans: 2; widows: 2; }
        }
      `}</style>

      {/* Toolbar — hidden on print */}
      <div className="no-print fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600 truncate">{curriculo.titulo_interno}</span>
          <div className="flex gap-2">
            <a
              href={`/api/curriculo/${id}/pdf`}
              target="_blank"
              className="h-9 px-4 text-sm text-white bg-[#10B981] hover:bg-[#059669] rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </a>
            <PrintButton />
            <a href="/dashboard" className="h-9 px-4 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center">
              Voltar
            </a>
          </div>
        </div>
      </div>

      {/* CV content */}
      <div className="pt-14 print:pt-0 bg-white min-h-screen">
        <div id="pdf-content" className="max-w-3xl mx-auto px-6 py-8 print:p-0 print:max-w-none">

          {/* Header */}
          <div className="flex items-start gap-5 mb-2">
            {pessoa.foto_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pessoa.foto_url}
                alt={pessoa.nome_completo}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#2563EB] shrink-0 print:w-16 print:h-16"
              />
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-[#111827] print:text-[#111827]">{pessoa.nome_completo}</h1>
              <p className="text-base text-[#2563EB] font-medium mt-0.5 print:text-[#1a4cb0]">{curriculo.titulo_interno}</p>
              {dataNasc && (
                <p className="text-xs text-gray-500 mt-0.5">Nascimento: {dataNasc}</p>
              )}
              {contatos.length > 0 && (
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{contatos.join("  ·  ")}</p>
              )}
              {enderecoFmt && (
                <p className="text-xs text-gray-500 mt-0.5">{enderecoFmt}</p>
              )}
            </div>
          </div>

          {/* Resumo */}
          {curriculo.resumo_profissional && (
            <>
              {sectionTitle("Resumo Profissional")}
              <p className="text-sm text-gray-700 leading-relaxed">{curriculo.resumo_profissional}</p>
            </>
          )}

          {/* Vaga */}
          {sectionTitle("Vaga")}
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
            {curriculo.cargo_objetivo && (
              <div className="col-span-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Cargo pretendido</span>
                <p className="text-gray-800 font-medium">{curriculo.cargo_objetivo}</p>
              </div>
            )}
            {curriculo.empresa_nome && (
              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Empresa</span>
                <p className="text-gray-800">{curriculo.empresa_nome}</p>
              </div>
            )}
            {pretensao && (
              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pretensão salarial</span>
                <p className="text-gray-800">{pretensao}</p>
              </div>
            )}
            {curriculo.regime && (
              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Regime</span>
                <p className="text-gray-800">{curriculo.regime}</p>
              </div>
            )}
            {curriculo.modalidade && (
              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Modalidade</span>
                <p className="text-gray-800">{curriculo.modalidade}</p>
              </div>
            )}
          </div>

          {/* Experiência */}
          {experiencias.length > 0 && (
            <>
              {sectionTitle("Experiência Profissional")}
              <div className="space-y-4">
                {experiencias.map((e, i) => (
                  <div key={i} className="pdf-item">
                    <div className="flex justify-between items-baseline gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900">{e.cargo}</p>
                      <p className="text-xs text-gray-500 whitespace-nowrap">
                        {fmtMesAno(e.inicio)} — {e.atual ? "Presente" : fmtMesAno(e.fim)}
                      </p>
                    </div>
                    <p className="text-xs text-[#2563EB] print:text-[#1a4cb0] font-medium">{e.empresa}</p>
                    {e.descricao && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{e.descricao}</p>}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Escolaridade */}
          {formacoes.length > 0 && (
            <>
              {sectionTitle("Escolaridade")}
              <div className="space-y-3">
                {formacoes.map((f, i) => (
                  <div key={i} className="pdf-item">
                    <div className="flex justify-between items-baseline gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900">{f.curso}</p>
                      <p className="text-xs text-gray-500 whitespace-nowrap">
                        {fmtAno(f.inicio)}{f.inicio && (f.fim || f.atual) ? " — " : ""}
                        {f.atual ? "Cursando" : fmtAno(f.fim)}
                      </p>
                    </div>
                    <p className="text-xs text-[#2563EB] print:text-[#1a4cb0] font-medium">
                      {f.instituicao}{f.nivel ? ` · ${f.nivel}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Trabalho Voluntário */}
          {voluntarios.length > 0 && (
            <>
              {sectionTitle("Trabalho Voluntário")}
              <div className="space-y-3">
                {voluntarios.map((v, i) => (
                  <div key={i} className="pdf-item">
                    <div className="flex justify-between items-baseline gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900">{v.funcao}</p>
                      <p className="text-xs text-gray-500 whitespace-nowrap">
                        {fmtMesAno(v.inicio)} — {v.atual ? "Presente" : fmtMesAno(v.fim)}
                      </p>
                    </div>
                    <p className="text-xs text-[#2563EB] print:text-[#1a4cb0] font-medium">{v.organizacao}</p>
                    {v.descricao && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{v.descricao}</p>}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Habilidades */}
          {habilidades.length > 0 && (
            <>
              {sectionTitle("Habilidades")}
              <div className="space-y-1">
                {Object.entries(habilidadesPorCategoria)
                  .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
                  .map(([cat, items]) => (
                    <p key={cat} className="pdf-item text-xs text-gray-700 leading-relaxed">
                      <span className="font-semibold">{cat}:</span>{" "}
                      <span className="text-gray-600">{items.join(", ")}</span>
                    </p>
                  ))}
              </div>
            </>
          )}

          {/* Idiomas */}
          {idiomas.length > 0 && (
            <>
              {sectionTitle("Idiomas")}
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                {idiomas.map((id, i) => (
                  <p key={i} className="pdf-item text-sm text-gray-700">
                    <span className="font-medium">{id.nome}</span>
                    {id.nivel ? <span className="text-gray-500"> · {id.nivel}</span> : ""}
                  </p>
                ))}
              </div>
            </>
          )}

          {/* Cursos */}
          {cursos.length > 0 && (
            <>
              {sectionTitle("Cursos e Certificações")}
              <div className="space-y-1.5">
                {cursos.map((c, i) => (
                  <div key={i} className="pdf-item flex justify-between items-baseline gap-2 flex-wrap">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{c.nome}</span>
                      {c.instituicao ? <span className="text-gray-500 text-xs"> · {c.instituicao}</span> : ""}
                    </p>
                    {c.data_conclusao && (
                      <p className="text-xs text-gray-500 whitespace-nowrap">{fmtAno(c.data_conclusao)}</p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Referências */}
          {referencias.length > 0 && (
            <>
              {sectionTitle("Referências")}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2">
                {referencias.map((r, i) => (
                  <div key={i} className="pdf-item">
                    <p className="text-sm font-semibold text-gray-900">{r.nome}</p>
                    {(r.cargo || r.empresa) && (
                      <p className="text-xs text-gray-600">{[r.cargo, r.empresa].filter(Boolean).join(" · ")}</p>
                    )}
                    {r.telefone && <p className="text-xs text-gray-500">{r.telefone}</p>}
                    {r.email && <p className="text-xs text-gray-500">{r.email}</p>}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Rodapé PDF — fixed at bottom of every page when printing */}
          <div className="pdf-footer mt-10 pt-3 border-t border-gray-200 text-[9px] text-gray-400 leading-relaxed">
            <p className="uppercase tracking-widest text-[8px] text-gray-300 font-medium mb-0.5">Currículo gerado por</p>
            <span className="font-semibold text-gray-500">Aqui Tem Talento</span>
            {" · "}aquitemtalento.com.br · {new Date().toLocaleDateString("pt-BR")}
          </div>

        </div>
      </div>
    </>
  );
}
