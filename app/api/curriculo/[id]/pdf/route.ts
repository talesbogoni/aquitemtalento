import { NextRequest } from 'next/server';
import { getSession } from '@/app/lib/session';
import { queryOneAsUser, queryAsUser } from '@/app/lib/db';
import { renderCvPdf } from '@/app/lib/cv-pdf';
import type { CvData } from '@/app/components/CurriculoPdfDoc';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await getSession();
  if (!session) {
    return new Response('Não autorizado', { status: 401 });
  }

  const pessoa = await queryOneAsUser<{
    pessoa_id: string; nome_completo: string; foto_url: string | null;
    telefone: string | null; whatsapp: string | null; instagram: string | null;
    linkedin: string | null; github: string | null; portfolio: string | null;
    cidade: string | null; estado: string | null; data_nascimento: unknown;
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
  if (!pessoa) return new Response('Não encontrado', { status: 404 });

  const curriculo = await queryOneAsUser<{
    curriculo_id: string; titulo_interno: string; cargo_objetivo: string | null;
    resumo_profissional: string | null; pretensao_min: number | null;
    regime: string | null; modalidade: string | null; empresa_nome: string | null;
  }>(
    session.perfilId,
    'SELECT * FROM curriculo WHERE curriculo_id = $1 AND pessoa_id = $2 AND deletado_em IS NULL',
    [id, pessoa.pessoa_id]
  );
  if (!curriculo) return new Response('Currículo não encontrado', { status: 404 });

  const [experiencias, formacoes, voluntarios, idiomas, habilidades, cursos, referencias] =
    await Promise.all([
      queryAsUser<{ empresa: string; cargo: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        session.perfilId,
        'SELECT empresa, cargo, descricao, inicio, fim, atual FROM experiencia WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC',
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ instituicao: string; curso: string; nivel: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        session.perfilId,
        'SELECT instituicao, curso, nivel, inicio, fim, atual FROM formacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC NULLS LAST',
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ organizacao: string; funcao: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }>(
        session.perfilId,
        'SELECT organizacao, funcao, descricao, inicio, fim, atual FROM trabalho_voluntario WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC',
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; nivel: string }>(
        session.perfilId,
        'SELECT nome, nivel FROM idioma WHERE pessoa_id = $1 ORDER BY nome',
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; categoria: string | null }>(
        session.perfilId,
        'SELECT nome, categoria FROM habilidade WHERE pessoa_id = $1 ORDER BY categoria NULLS LAST, nome',
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; instituicao: string | null; data_conclusao: unknown }>(
        session.perfilId,
        'SELECT nome, instituicao, data_conclusao FROM curso_certificacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY data_conclusao DESC NULLS LAST',
        [pessoa.pessoa_id]
      ),
      queryAsUser<{ nome: string; cargo: string | null; empresa: string | null; telefone: string | null; email: string | null }>(
        session.perfilId,
        'SELECT nome, cargo, empresa, telefone, email FROM referencia_profissional WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY nome',
        [pessoa.pessoa_id]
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
      nome_completo: pessoa.nome_completo, foto_url: pessoa.foto_url, email: pessoa.email,
      telefone: pessoa.telefone, whatsapp: pessoa.whatsapp, instagram: pessoa.instagram,
      linkedin: pessoa.linkedin, github: pessoa.github, portfolio: pessoa.portfolio,
      cidade: pessoa.cidade, estado: pessoa.estado, data_nascimento: pessoa.data_nascimento,
      logradouro: pessoa.logradouro, numero: pessoa.numero, complemento: pessoa.complemento,
      bairro: pessoa.bairro, cep: pessoa.cep,
    },
    curriculo: {
      titulo_interno: curriculo.titulo_interno, cargo_objetivo: curriculo.cargo_objetivo,
      resumo_profissional: curriculo.resumo_profissional, pretensao_min: curriculo.pretensao_min,
      regime: curriculo.regime, modalidade: curriculo.modalidade, empresa_nome: curriculo.empresa_nome,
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
