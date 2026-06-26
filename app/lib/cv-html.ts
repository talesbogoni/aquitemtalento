import type { CvData } from '@/app/components/CurriculoPdfDoc';

const MONTHS = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];

function esc(s: string): string {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function toIso(raw: unknown): string {
  if (!raw) return '';
  const s = String(raw);
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(s);
  if (isNaN(d.getTime())) return '';
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;
}

function fmtMesAno(raw: unknown): string {
  const iso = toIso(raw);
  if (!iso) return '';
  const [y, m] = iso.split('-');
  return `${MONTHS[parseInt(m)-1]}/${y}`;
}

function fmtAno(raw: unknown): string {
  return toIso(raw).substring(0, 4);
}

function secHdr(title: string): string {
  return `<div class="sh"><span class="st">${esc(title.toUpperCase())}</span><hr class="sl"></div>`;
}

export function generateCvHtml(data: CvData, fotoBase64: string | null): string {
  const { pessoa, curriculo, experiencias, formacoes, voluntarios, idiomas, habilidadesPorCategoria, cursos, referencias } = data;

  const contatos: string[] = [];
  if (pessoa.email) contatos.push(esc(pessoa.email));
  if (pessoa.telefone) contatos.push(esc(pessoa.telefone));
  if (pessoa.whatsapp && pessoa.whatsapp !== pessoa.telefone) contatos.push(`WhatsApp: ${esc(pessoa.whatsapp)}`);
  if (pessoa.instagram) contatos.push(esc(pessoa.instagram.startsWith('@') ? pessoa.instagram : `@${pessoa.instagram}`));
  if (pessoa.linkedin) contatos.push(esc(pessoa.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//,'')));
  if (pessoa.github) contatos.push(esc(pessoa.github.replace(/^https?:\/\/(www\.)?github\.com\//,'')));
  if (pessoa.portfolio) contatos.push(esc(pessoa.portfolio.replace(/^https?:\/\//,'')));

  const addrParts: string[] = [];
  if (pessoa.logradouro) {
    let l = pessoa.logradouro;
    if (pessoa.numero) l += `, ${pessoa.numero}`;
    if (pessoa.complemento) l += ` ${pessoa.complemento}`;
    addrParts.push(esc(l));
  }
  if (pessoa.bairro) addrParts.push(esc(pessoa.bairro));
  if (pessoa.cep) addrParts.push(`CEP ${esc(pessoa.cep)}`);
  const cidEst = [pessoa.cidade, pessoa.estado].filter((x): x is string => !!x).map(esc).join(' — ');
  if (cidEst) addrParts.push(cidEst);
  const endereco = addrParts.join(' · ');

  const dataNasc = (() => {
    const iso = toIso(pessoa.data_nascimento);
    if (!iso) return null;
    const [y, m, dd] = iso.split('-');
    return `${dd}/${m}/${y}`;
  })();

  const pretensao = curriculo.pretensao_min
    ? curriculo.pretensao_min.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
    : null;

  // cargo_objetivo é o título principal do currículo
  const cargoTitle = curriculo.cargo_objetivo || curriculo.titulo_interno;
  const fotoTag = fotoBase64 ? `<img src="${fotoBase64}" class="foto" alt="">` : '';

  // Seção VAGA: cargo_objetivo foi para o cabeçalho, mostramos só os detalhes restantes
  const hasVaga = !!(curriculo.empresa_nome || pretensao || curriculo.regime || curriculo.modalidade);
  const vagaHtml = hasVaga ? `
<div class="sec">
  ${secHdr('Vaga')}
  <div class="vg">
    ${curriculo.empresa_nome ? `<div class="vi"><div class="vl">EMPRESA</div><div class="vv">${esc(curriculo.empresa_nome)}</div></div>` : ''}
    ${pretensao ? `<div class="vi"><div class="vl">PRETENSÃO SALARIAL</div><div class="vv">${esc(pretensao)}</div></div>` : ''}
    ${curriculo.regime ? `<div class="vi"><div class="vl">REGIME</div><div class="vv">${esc(curriculo.regime)}</div></div>` : ''}
    ${curriculo.modalidade ? `<div class="vi"><div class="vl">MODALIDADE</div><div class="vv">${esc(curriculo.modalidade)}</div></div>` : ''}
  </div>
</div>` : '';

  const resumoHtml = curriculo.resumo_profissional ? `
<div class="sec">
  ${secHdr('Resumo Profissional')}
  <p class="rt">${esc(curriculo.resumo_profissional)}</p>
</div>` : '';

  const expHtml = experiencias.length ? `
<div class="sec">
  ${secHdr('Experiência Profissional')}
  ${experiencias.map(e => `
  <div class="it">
    <div class="ir"><span class="itn">${esc(e.cargo)}</span><span class="id">${fmtMesAno(e.inicio)} — ${e.atual ? 'Presente' : fmtMesAno(e.fim)}</span></div>
    <div class="is">${esc(e.empresa)}</div>
    ${e.descricao ? `<div class="idsc">${esc(e.descricao)}</div>` : ''}
  </div>`).join('')}
</div>` : '';

  const formHtml = formacoes.length ? `
<div class="sec">
  ${secHdr('Escolaridade')}
  ${formacoes.map(f => `
  <div class="it">
    <div class="ir"><span class="itn">${esc(f.curso)}</span><span class="id">${fmtAno(f.inicio)}${f.inicio && (f.fim || f.atual) ? ' — ' : ''}${f.atual ? 'Cursando' : fmtAno(f.fim)}</span></div>
    <div class="is">${esc(f.instituicao)}${f.nivel ? ` · ${esc(f.nivel)}` : ''}</div>
  </div>`).join('')}
</div>` : '';

  const volHtml = voluntarios.length ? `
<div class="sec">
  ${secHdr('Trabalho Voluntário')}
  ${voluntarios.map(v => `
  <div class="it">
    <div class="ir"><span class="itn">${esc(v.funcao)}</span><span class="id">${fmtMesAno(v.inicio)} — ${v.atual ? 'Presente' : fmtMesAno(v.fim)}</span></div>
    <div class="is">${esc(v.organizacao)}</div>
    ${v.descricao ? `<div class="idsc">${esc(v.descricao)}</div>` : ''}
  </div>`).join('')}
</div>` : '';

  const habEntries = Object.entries(habilidadesPorCategoria).sort(([a],[b]) => a.localeCompare(b,'pt-BR'));
  const habHtml = habEntries.length ? `
<div class="sec">
  ${secHdr('Habilidades')}
  ${habEntries.map(([cat, items]) => `<div class="sk"><strong>${esc(cat)}:</strong> ${items.map(esc).join(', ')}</div>`).join('')}
</div>` : '';

  const idiomaHtml = idiomas.length ? `
<div class="sec">
  ${secHdr('Idiomas')}
  ${idiomas.map(id => `<div class="sk"><strong>${esc(id.nome)}</strong> · ${esc(id.nivel)}</div>`).join('')}
</div>` : '';

  const cursosHtml = cursos.length ? `
<div class="sec">
  ${secHdr('Cursos e Certificações')}
  ${cursos.map(c => `
  <div class="it">
    <div class="ir">
      <span class="itn">${esc(c.nome)}${c.instituicao ? `<span class="iin"> · ${esc(c.instituicao)}</span>` : ''}</span>
      ${c.data_conclusao ? `<span class="id">${fmtAno(c.data_conclusao)}</span>` : ''}
    </div>
  </div>`).join('')}
</div>` : '';

  const refHtml = referencias.length ? `
<div class="sec">
  ${secHdr('Referências')}
  <div class="rg">
    ${referencias.map(r => `
    <div class="ri">
      <div class="itn">${esc(r.nome)}</div>
      ${(r.cargo||r.empresa) ? `<div class="is">${[r.cargo,r.empresa].filter((x): x is string => !!x).map(esc).join(' · ')}</div>` : ''}
      ${r.telefone ? `<div class="id">${esc(r.telefone)}</div>` : ''}
      ${r.email ? `<div class="id">${esc(r.email)}</div>` : ''}
    </div>`).join('')}
  </div>
</div>` : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<style>
@page{size:A4;margin:12mm 14mm 22mm 14mm;}
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:FreeSans,Arial,Helvetica,sans-serif;font-size:9.5pt;line-height:1.45;color:#111827;widows:3;orphans:3;}
.hdr{display:flex;gap:14px;align-items:flex-start;margin-bottom:14px;}
.foto{width:68px;height:68px;border-radius:50%;object-fit:cover;flex-shrink:0;}
.hi{flex:1;min-width:0;}
.hc{font-size:15pt;font-weight:bold;color:#2563EB;line-height:1.2;}
.hn{font-size:11pt;font-weight:bold;color:#111827;margin-top:3px;}
.hb{font-size:8pt;color:#6B7280;margin-top:4px;}
.hx{font-size:8pt;color:#374151;margin-top:3px;}
.ha{font-size:8pt;color:#9CA3AF;margin-top:2px;}
.sec{margin-top:11px;}
.sh{display:flex;align-items:center;margin-bottom:4px;page-break-after:avoid;break-after:avoid;}
.st{font-size:7pt;font-weight:bold;color:#2563EB;letter-spacing:1.2px;white-space:nowrap;}
hr.sl{flex:1;height:0.5px;border:none;background:#BFDBFE;margin-left:5px;}
.it{margin-bottom:6px;page-break-inside:avoid;break-inside:avoid;}
.ir{display:flex;justify-content:space-between;align-items:baseline;gap:8px;}
.itn{font-size:9.5pt;font-weight:bold;color:#111827;flex:1;}
.iin{font-size:8pt;font-weight:normal;color:#6B7280;}
.id{font-size:8pt;color:#6B7280;white-space:nowrap;flex-shrink:0;}
.is{font-size:8pt;color:#2563EB;margin-top:1px;}
.idsc{font-size:8pt;color:#4B5563;margin-top:2px;line-height:1.5;}
.rt{font-size:9pt;color:#374151;line-height:1.55;}
.vg{display:flex;flex-wrap:wrap;gap:5px 4%;}
.vi{width:48%;}
.vl{font-size:7pt;font-weight:bold;color:#6B7280;letter-spacing:0.8px;}
.vv{font-size:9.5pt;color:#111827;margin-top:1px;}
.sk{font-size:8pt;color:#374151;line-height:1.6;margin-bottom:1px;page-break-inside:avoid;break-inside:avoid;}
.rg{display:flex;flex-wrap:wrap;gap:5px 4%;}
.ri{width:48%;margin-bottom:4px;page-break-inside:avoid;break-inside:avoid;}
</style>
</head>
<body>
<div class="hdr">
  ${fotoTag}
  <div class="hi">
    <div class="hc">${esc(cargoTitle)}</div>
    <div class="hn">${esc(pessoa.nome_completo)}</div>
    ${dataNasc ? `<div class="hb">Nascimento: ${dataNasc}</div>` : ''}
    ${contatos.length ? `<div class="hx">${contatos.join('  ·  ')}</div>` : ''}
    ${endereco ? `<div class="ha">${endereco}</div>` : ''}
  </div>
</div>
${vagaHtml}
${resumoHtml}
${expHtml}
${formHtml}
${volHtml}
${habHtml}
${idiomaHtml}
${cursosHtml}
${refHtml}
</body>
</html>`;
}
