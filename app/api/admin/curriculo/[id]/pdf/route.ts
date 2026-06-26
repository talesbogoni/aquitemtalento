import { NextRequest } from 'next/server';
import { getSession } from '@/app/lib/session';
import { queryAsUser, queryOneAsUser } from '@/app/lib/db';
import { renderCvPdf } from '@/app/lib/cv-pdf';
import type { CvData } from '@/app/components/CurriculoPdfDoc';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return new Response('Não autorizado', { status: 401 });
  }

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
  if (!row) return new Response('Não encontrado', { status: 404 });

  const pessoaId = row.pessoa_id;

  const [experiencias, formacoes, voluntarios, idiomas, habilidades, cursos, referencias] =
    await Promise.all([
      queryAsUser<{ empresa: string; cargo: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        pid,
        'SELECT empresa, cargo, descricao, inicio, fim, atual FROM experiencia WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC',
        [pessoaId]
      ),
      queryAsUser<{ instituicao: string; curso: string; nivel: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        pid,
        'SELECT instituicao, curso, nivel, inicio, fim, atual FROM formacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC NULLS LAST',
        [pessoaId]
      ),
      queryAsUser<{ organizacao: string; funcao: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        pid,
        'SELECT organizacao, funcao, descricao, inicio, fim, atual FROM trabalho_voluntario WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC',
        [pessoaId]
      ),
      queryAsUser<{ nome: string; nivel: string }>(
        pid,
        'SELECT nome, nivel FROM idioma WHERE pessoa_id = $1 ORDER BY nome',
        [pessoaId]
      ),
      queryAsUser<{ nome: string; categoria: string | null }>(
        pid,
        'SELECT nome, categoria FROM habilidade WHERE pessoa_id = $1 ORDER BY categoria NULLS LAST, nome',
        [pessoaId]
      ),
      queryAsUser<{ nome: string; instituicao: string | null; data_conclusao: unknown }>(
        pid,
        'SELECT nome, instituicao, data_conclusao FROM curso_certificacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY data_conclusao DESC NULLS LAST',
        [pessoaId]
      ),
      queryAsUser<{ nome: string; cargo: string | null; empresa: string | null; telefone: string | null; email: string | null }>(
        pid,
        'SELECT nome, cargo, empresa, telefone, email FROM referencia_profissional WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY nome',
        [pessoaId]
      ),
    ]);

  const habilidadesPorCategoria: Record<string, string[]> = {};
  for (const h of habilidades) {
    const cat = h.categoria ?? 'Outras';
    if (!habilidadesPorCategoria[cat]) habilidadesPorCategoria[cat] = [];
    habilidadesPorCategoria[cat].push(h.nome);
  }

  const data: CvData = {
    pessoa: {
      nome_completo: row.nome_completo, foto_url: row.foto_url, email: row.email,
      telefone: row.telefone, whatsapp: row.whatsapp, instagram: row.instagram,
      linkedin: row.linkedin, github: row.github, portfolio: row.portfolio,
      cidade: row.cidade, estado: row.estado, data_nascimento: row.data_nascimento,
      logradouro: row.logradouro, numero: row.numero, complemento: row.complemento,
      bairro: row.bairro, cep: row.cep,
    },
    curriculo: {
      titulo_interno: row.titulo_interno, cargo_objetivo: row.cargo_objetivo,
      resumo_profissional: row.resumo_profissional, pretensao_min: row.pretensao_min,
      regime: row.regime, modalidade: row.modalidade, empresa_nome: row.empresa_nome,
    },
    experiencias, formacoes, voluntarios, idiomas, habilidadesPorCategoria, cursos, referencias,
  };

  const { buffer, filename } = await renderCvPdf(data);

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
