"use server";

import { getSession } from "@/app/lib/session";
import { queryOneAsUser, queryAsUser } from "@/app/lib/db";
import { enviarCurriculoEmail } from "@/app/lib/email";

export async function enviarCurriculo(
  curriculoId: string,
  emailDestino: string,
  assunto: string
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Sessão inválida." };

  const pessoa = await queryOneAsUser<{
    pessoa_id: string; nome_completo: string;
    telefone: string | null; whatsapp: string | null;
    linkedin: string | null; cidade: string | null; estado: string | null;
    email: string;
  }>(
    session.perfilId,
    `SELECT p.pessoa_id, p.nome_completo, p.telefone, p.whatsapp, p.linkedin, p.cidade, p.estado, pf.email
     FROM pessoa p JOIN perfil pf ON pf.perfil_id = p.perfil_id
     WHERE p.perfil_id = $1 AND p.deletado_em IS NULL`,
    [session.perfilId]
  );
  if (!pessoa) return { ok: false, error: "Candidato não encontrado." };

  const curriculo = await queryOneAsUser<{
    curriculo_id: string; titulo_interno: string; cargo_objetivo: string | null;
    resumo_profissional: string | null; pretensao_min: number | null;
    regime: string | null; modalidade: string | null; empresa_nome: string | null;
  }>(
    session.perfilId,
    "SELECT * FROM curriculo WHERE curriculo_id = $1 AND pessoa_id = $2 AND deletado_em IS NULL",
    [curriculoId, pessoa.pessoa_id]
  );
  if (!curriculo) return { ok: false, error: "Currículo não encontrado." };

  const [experiencias, formacoes, habilidades, idiomas] = await Promise.all([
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
    queryAsUser<{ nome: string; categoria: string | null }>(
      session.perfilId,
      "SELECT nome, categoria FROM habilidade WHERE pessoa_id = $1 ORDER BY categoria NULLS LAST, nome",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{ nome: string; nivel: string }>(
      session.perfilId,
      "SELECT nome, nivel FROM idioma WHERE pessoa_id = $1 ORDER BY nome",
      [pessoa.pessoa_id]
    ),
  ]);

  const habilidadesPorCategoria: Record<string, string[]> = {};
  for (const h of habilidades) {
    const cat = h.categoria ?? "Outras";
    if (!habilidadesPorCategoria[cat]) habilidadesPorCategoria[cat] = [];
    habilidadesPorCategoria[cat].push(h.nome);
  }

  try {
    await enviarCurriculoEmail({
      emailDestino,
      assunto,
      candidato: {
        nome: pessoa.nome_completo,
        email: pessoa.email,
        telefone: pessoa.telefone,
        whatsapp: pessoa.whatsapp,
        linkedin: pessoa.linkedin,
        cidade: pessoa.cidade,
        estado: pessoa.estado,
      },
      curriculo,
      experiencias,
      formacoes,
      habilidadesPorCategoria,
      idiomas,
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "Erro ao enviar email. Tente novamente." };
  }
}
