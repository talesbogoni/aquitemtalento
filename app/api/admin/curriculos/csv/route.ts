import { NextRequest } from 'next/server';
import { getSession } from '@/app/lib/session';
import { queryAsUser } from '@/app/lib/db';

function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (s.includes('"') || s.includes(',') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toLocalDate(d: unknown): string {
  if (!d) return '';
  try { return new Date(String(d)).toLocaleDateString('pt-BR'); } catch { return ''; }
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return new Response('Não autorizado', { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const q     = sp.get('q')?.trim() ?? '';
  const estado    = sp.get('estado') ?? '';
  const cargo     = sp.get('cargo')?.trim() ?? '';
  const regime    = sp.get('regime') ?? '';
  const modalidade = sp.get('modalidade') ?? '';
  const de    = sp.get('de') ?? '';
  const ate   = sp.get('ate') ?? '';

  const conds: string[] = ['c.deletado_em IS NULL', 'pes.deletado_em IS NULL', 'pf.deletado_em IS NULL'];
  const vals: unknown[] = [];

  if (q) {
    const n = vals.length + 1;
    conds.push(`(pes.nome_completo ILIKE $${n} OR pf.email ILIKE $${n})`);
    vals.push(`%${q}%`);
  }
  if (estado) { conds.push(`pes.estado = $${vals.length + 1}`); vals.push(estado); }
  if (cargo)  { conds.push(`c.cargo_objetivo ILIKE $${vals.length + 1}`); vals.push(`%${cargo}%`); }
  if (regime) { conds.push(`c.regime = $${vals.length + 1}`); vals.push(regime); }
  if (modalidade) { conds.push(`c.modalidade = $${vals.length + 1}`); vals.push(modalidade); }
  if (de)  { conds.push(`pf.criado_em >= $${vals.length + 1}`); vals.push(de); }
  if (ate) { conds.push(`pf.criado_em <= $${vals.length + 1}`); vals.push(ate + 'T23:59:59'); }

  const rows = await queryAsUser<{
    nome_completo: string; email: string; telefone: string | null;
    cidade: string | null; estado: string | null;
    titulo_interno: string; cargo_objetivo: string | null;
    regime: string | null; modalidade: string | null; pretensao_min: number | null;
    empresa_nome: string | null; cadastrado_em: Date; atualizado_em: Date;
  }>(
    session.perfilId,
    `SELECT pes.nome_completo, pf.email, pes.telefone, pes.cidade, pes.estado,
            c.titulo_interno, c.cargo_objetivo, c.regime, c.modalidade, c.pretensao_min,
            c.empresa_nome, pf.criado_em AS cadastrado_em, c.atualizado_em
     FROM curriculo c
     JOIN pessoa pes ON pes.pessoa_id = c.pessoa_id
     JOIN perfil pf  ON pf.perfil_id  = pes.perfil_id
     WHERE ${conds.join(' AND ')}
     ORDER BY c.atualizado_em DESC
     LIMIT 5000`,
    vals
  );

  const header = ['Nome', 'Email', 'Telefone', 'Cidade', 'Estado',
    'Título do currículo', 'Cargo objetivo', 'Regime', 'Modalidade',
    'Pretensão (R$)', 'Empresa', 'Cadastro', 'Última atualização'];

  const lines = [
    header.join(','),
    ...rows.map(r => [
      r.nome_completo, r.email, r.telefone, r.cidade, r.estado,
      r.titulo_interno, r.cargo_objetivo, r.regime, r.modalidade,
      r.pretensao_min ?? '', r.empresa_nome,
      toLocalDate(r.cadastrado_em), toLocalDate(r.atualizado_em),
    ].map(csvEscape).join(',')),
  ];

  return new Response('﻿' + lines.join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="curriculos_${new Date().toISOString().slice(0,10)}.csv"`,
    },
  });
}
