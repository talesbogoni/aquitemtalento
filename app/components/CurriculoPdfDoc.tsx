import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';

// Logo lido uma vez no startup do servidor
let LOGO_2DESTINOS: string | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs   = require('fs')   as { readFileSync: (p: string) => Buffer };
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require('path') as { join: (...a: string[]) => string };
  const buf = fs.readFileSync(path.join(process.cwd(), 'public', 'logo_2destinos.png'));
  LOGO_2DESTINOS = `data:image/png;base64,${buf.toString('base64')}`;
} catch { /* logo indisponível */ }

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

const BLUE = '#2563EB';
const DARK = '#111827';
const GRAY = '#374151';
const MID  = '#6B7280';
const LITE = '#9CA3AF';

const s = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: DARK,
    paddingTop: 34,
    paddingRight: 40,
    paddingBottom: 70,
    paddingLeft: 40,
    lineHeight: 1.45,
  },
  /* Header */
  headerRow: { flexDirection: 'row', marginBottom: 10 },
  photo: { width: 58, height: 58, borderRadius: 29, marginRight: 14 },
  headerInfo: { flex: 1 },
  name: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: DARK },
  subtitle: { fontSize: 10, color: BLUE, marginTop: 2 },
  birth: { fontSize: 8, color: MID, marginTop: 2 },
  contacts: { fontSize: 8, color: GRAY, marginTop: 3 },
  addressLine: { fontSize: 8, color: MID, marginTop: 1 },
  /* Section */
  secWrap: { marginTop: 13 },
  secRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  secTitle: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: BLUE, letterSpacing: 1.2 },
  secLine: { flex: 1, height: 0.5, backgroundColor: '#BFDBFE', marginLeft: 5 },
  /* Generic item — wrap={false} on each */
  item: { marginBottom: 7 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between' },
  itemTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: DARK, flex: 1, paddingRight: 8 },
  itemDate: { fontSize: 8, color: MID, flexShrink: 0 },
  itemSub: { fontSize: 8, color: BLUE, marginTop: 1 },
  itemDesc: { fontSize: 8, color: '#4B5563', marginTop: 2, lineHeight: 1.5 },
  /* Vaga */
  vagaHalf: { width: '48%', marginBottom: 4 },
  vagaFull: { width: '100%', marginBottom: 4 },
  vagaLabel: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: MID, letterSpacing: 0.8 },
  vagaValue: { fontSize: 9, color: DARK, marginTop: 1 },
  /* Skills / idiomas */
  skillLine: { fontSize: 8, color: GRAY, lineHeight: 1.6, marginBottom: 2 },
  /* Footer — fixed on every page */
  footer: {
    position: 'absolute',
    bottom: 16,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.5,
    borderTopColor: '#E5E7EB',
    paddingTop: 5,
  },
  footerLabel: { fontSize: 6.5, fontFamily: 'Helvetica-Bold', color: '#D1D5DB', letterSpacing: 1, marginBottom: 2 },
  footerText: { fontSize: 7, color: LITE, lineHeight: 1.55 },
  footerRight: { flexDirection: 'row', alignItems: 'center' },
  footerRightText: { fontSize: 7, color: LITE, lineHeight: 1.55, textAlign: 'right', marginRight: 8 },
  footerRightLabel: { fontSize: 6.5, fontFamily: 'Helvetica-Bold', color: '#D1D5DB', letterSpacing: 1, textAlign: 'right', marginBottom: 2 },
  footerLogo: { width: 48, height: 20 },
});

function SecTitle({ t }: { t: string }) {
  return (
    <View style={s.secRow}>
      <Text style={s.secTitle}>{t.toUpperCase()}</Text>
      <View style={s.secLine} />
    </View>
  );
}

export interface CvData {
  pessoa: {
    nome_completo: string;
    foto_url: string | null;
    email: string | null;
    telefone: string | null;
    whatsapp: string | null;
    instagram: string | null;
    linkedin: string | null;
    github: string | null;
    portfolio: string | null;
    cidade: string | null;
    estado: string | null;
    data_nascimento: unknown;
    logradouro: string | null;
    numero: string | null;
    complemento: string | null;
    bairro: string | null;
    cep: string | null;
  };
  curriculo: {
    titulo_interno: string;
    cargo_objetivo: string | null;
    resumo_profissional: string | null;
    pretensao_min: number | null;
    regime: string | null;
    modalidade: string | null;
    empresa_nome: string | null;
  };
  experiencias: { empresa: string; cargo: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }[];
  formacoes: { instituicao: string; curso: string; nivel: string | null; inicio: unknown; fim: unknown; atual: boolean }[];
  voluntarios: { organizacao: string; funcao: string; descricao: string | null; inicio: unknown; fim: unknown; atual: boolean }[];
  idiomas: { nome: string; nivel: string }[];
  habilidadesPorCategoria: Record<string, string[]>;
  cursos: { nome: string; instituicao: string | null; data_conclusao: unknown }[];
  referencias: { nome: string; cargo: string | null; empresa: string | null; telefone: string | null; email: string | null }[];
}

export default function CurriculoPdfDoc({ data }: { data: CvData }) {
  const {
    pessoa, curriculo, experiencias, formacoes, voluntarios,
    idiomas, habilidadesPorCategoria, cursos, referencias,
  } = data;

  /* Contacts line */
  const contatos: string[] = [];
  if (pessoa.email) contatos.push(pessoa.email);
  if (pessoa.telefone) contatos.push(pessoa.telefone);
  if (pessoa.whatsapp && pessoa.whatsapp !== pessoa.telefone) contatos.push(`WhatsApp: ${pessoa.whatsapp}`);
  if (pessoa.instagram) contatos.push(pessoa.instagram.startsWith('@') ? pessoa.instagram : `@${pessoa.instagram}`);
  if (pessoa.linkedin) contatos.push(pessoa.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, 'linkedin.com/in/'));
  if (pessoa.github) contatos.push(pessoa.github.replace(/^https?:\/\/(www\.)?github\.com\//, 'github.com/'));
  if (pessoa.portfolio) contatos.push(pessoa.portfolio.replace(/^https?:\/\//, ''));

  /* Address */
  const addrParts: string[] = [];
  if (pessoa.logradouro) {
    let l = pessoa.logradouro;
    if (pessoa.numero) l += `, ${pessoa.numero}`;
    if (pessoa.complemento) l += ` ${pessoa.complemento}`;
    addrParts.push(l);
  }
  if (pessoa.bairro) addrParts.push(pessoa.bairro);
  if (pessoa.cep) addrParts.push(`CEP ${pessoa.cep}`);
  const cidEst = [pessoa.cidade, pessoa.estado].filter(Boolean).join(' — ');
  if (cidEst) addrParts.push(cidEst);
  const endereco = addrParts.join(' · ');

  /* Birth date */
  const dataNasc = (() => {
    const iso = toIso(pessoa.data_nascimento);
    if (!iso) return null;
    const [y, m, dd] = iso.split('-');
    return `${dd}/${m}/${y}`;
  })();

  const pretensao = curriculo.pretensao_min
    ? curriculo.pretensao_min.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
    : null;

  const today = new Date().toLocaleDateString('pt-BR');

  return (
    <Document>
      <Page size="A4" style={s.page}>

        {/* ── Cabeçalho ─────────────────────── */}
        <View style={s.headerRow}>
          {pessoa.foto_url && (
            <Image src={pessoa.foto_url} style={s.photo} />
          )}
          <View style={s.headerInfo}>
            <Text style={s.name}>{pessoa.nome_completo}</Text>
            <Text style={s.subtitle}>{curriculo.titulo_interno}</Text>
            {dataNasc && <Text style={s.birth}>Nascimento: {dataNasc}</Text>}
            {contatos.length > 0 && <Text style={s.contacts}>{contatos.join('  ·  ')}</Text>}
            {endereco && <Text style={s.addressLine}>{endereco}</Text>}
          </View>
        </View>

        {/* ── Resumo ────────────────────────── */}
        {curriculo.resumo_profissional && (
          <View style={s.secWrap}>
            <SecTitle t="Resumo Profissional" />
            <Text style={{ fontSize: 9, color: GRAY, lineHeight: 1.55 }}>
              {curriculo.resumo_profissional}
            </Text>
          </View>
        )}

        {/* ── Vaga ──────────────────────────── */}
        <View style={s.secWrap} wrap={false}>
          <SecTitle t="Vaga" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {curriculo.cargo_objetivo && (
              <View style={s.vagaFull}>
                <Text style={s.vagaLabel}>CARGO PRETENDIDO</Text>
                <Text style={{ ...s.vagaValue, fontFamily: 'Helvetica-Bold' }}>{curriculo.cargo_objetivo}</Text>
              </View>
            )}
            {curriculo.empresa_nome && (
              <View style={{ ...s.vagaHalf, marginRight: '4%' }}>
                <Text style={s.vagaLabel}>EMPRESA</Text>
                <Text style={s.vagaValue}>{curriculo.empresa_nome}</Text>
              </View>
            )}
            {pretensao && (
              <View style={s.vagaHalf}>
                <Text style={s.vagaLabel}>PRETENSÃO SALARIAL</Text>
                <Text style={s.vagaValue}>{pretensao}</Text>
              </View>
            )}
            {curriculo.regime && (
              <View style={{ ...s.vagaHalf, marginRight: '4%' }}>
                <Text style={s.vagaLabel}>REGIME</Text>
                <Text style={s.vagaValue}>{curriculo.regime}</Text>
              </View>
            )}
            {curriculo.modalidade && (
              <View style={s.vagaHalf}>
                <Text style={s.vagaLabel}>MODALIDADE</Text>
                <Text style={s.vagaValue}>{curriculo.modalidade}</Text>
              </View>
            )}
          </View>
        </View>

        {/* ── Experiência ───────────────────── */}
        {experiencias.length > 0 && (
          <View style={s.secWrap}>
            <SecTitle t="Experiência Profissional" />
            {experiencias.map((e, i) => (
              <View key={i} style={s.item} wrap={false}>
                <View style={s.itemRow}>
                  <Text style={s.itemTitle}>{e.cargo}</Text>
                  <Text style={s.itemDate}>
                    {fmtMesAno(e.inicio)} — {e.atual ? 'Presente' : fmtMesAno(e.fim)}
                  </Text>
                </View>
                <Text style={s.itemSub}>{e.empresa}</Text>
                {e.descricao && <Text style={s.itemDesc}>{e.descricao}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* ── Escolaridade ──────────────────── */}
        {formacoes.length > 0 && (
          <View style={s.secWrap}>
            <SecTitle t="Escolaridade" />
            {formacoes.map((f, i) => (
              <View key={i} style={s.item} wrap={false}>
                <View style={s.itemRow}>
                  <Text style={s.itemTitle}>{f.curso}</Text>
                  <Text style={s.itemDate}>
                    {fmtAno(f.inicio)}{f.inicio && (f.fim || f.atual) ? ' — ' : ''}
                    {f.atual ? 'Cursando' : fmtAno(f.fim)}
                  </Text>
                </View>
                <Text style={s.itemSub}>{f.instituicao}{f.nivel ? ` · ${f.nivel}` : ''}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Voluntário ────────────────────── */}
        {voluntarios.length > 0 && (
          <View style={s.secWrap}>
            <SecTitle t="Trabalho Voluntário" />
            {voluntarios.map((v, i) => (
              <View key={i} style={s.item} wrap={false}>
                <View style={s.itemRow}>
                  <Text style={s.itemTitle}>{v.funcao}</Text>
                  <Text style={s.itemDate}>
                    {fmtMesAno(v.inicio)} — {v.atual ? 'Presente' : fmtMesAno(v.fim)}
                  </Text>
                </View>
                <Text style={s.itemSub}>{v.organizacao}</Text>
                {v.descricao && <Text style={s.itemDesc}>{v.descricao}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* ── Habilidades ───────────────────── */}
        {Object.keys(habilidadesPorCategoria).length > 0 && (
          <View style={s.secWrap}>
            <SecTitle t="Habilidades" />
            {Object.entries(habilidadesPorCategoria)
              .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
              .map(([cat, items]) => (
                <Text key={cat} style={s.skillLine}>
                  <Text style={{ fontFamily: 'Helvetica-Bold' }}>{cat}: </Text>
                  {items.join(', ')}
                </Text>
              ))}
          </View>
        )}

        {/* ── Idiomas ───────────────────────── */}
        {idiomas.length > 0 && (
          <View style={s.secWrap}>
            <SecTitle t="Idiomas" />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {idiomas.map((id, i) => (
                <Text key={i} style={{ fontSize: 9, color: GRAY, marginRight: 20, marginBottom: 2 }}>
                  <Text style={{ fontFamily: 'Helvetica-Bold' }}>{id.nome}</Text>
                  {id.nivel ? `  ·  ${id.nivel}` : ''}
                </Text>
              ))}
            </View>
          </View>
        )}

        {/* ── Cursos e Certificações ────────── */}
        {cursos.length > 0 && (
          <View style={s.secWrap}>
            <SecTitle t="Cursos e Certificações" />
            {cursos.map((c, i) => (
              <View key={i} style={{ ...s.item, flexDirection: 'row', justifyContent: 'space-between' }} wrap={false}>
                <Text style={{ fontSize: 9, color: DARK, flex: 1, paddingRight: 8, fontFamily: 'Helvetica-Bold' }}>
                  {c.nome}{c.instituicao ? <Text style={{ fontSize: 8, color: MID, fontFamily: 'Helvetica' }}> · {c.instituicao}</Text> : null}
                </Text>
                {c.data_conclusao
                  ? <Text style={{ fontSize: 8, color: MID, flexShrink: 0 }}>{fmtAno(c.data_conclusao)}</Text>
                  : null}
              </View>
            ))}
          </View>
        )}

        {/* ── Referências ───────────────────── */}
        {referencias.length > 0 && (
          <View style={s.secWrap}>
            <SecTitle t="Referências" />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {referencias.map((r, i) => (
                <View key={i} style={{ width: '48%', marginRight: i % 2 === 0 ? '4%' : 0, marginBottom: 6 }} wrap={false}>
                  <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', color: DARK }}>{r.nome}</Text>
                  {(r.cargo || r.empresa) && (
                    <Text style={{ fontSize: 8, color: GRAY }}>{[r.cargo, r.empresa].filter(Boolean).join(' · ')}</Text>
                  )}
                  {r.telefone && <Text style={{ fontSize: 8, color: MID }}>{r.telefone}</Text>}
                  {r.email && <Text style={{ fontSize: 8, color: MID }}>{r.email}</Text>}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── Rodapé — repete em todas as páginas ── */}
        <View fixed style={s.footer}>
          <View>
            <Text style={s.footerLabel}>CURRÍCULO GERADO POR</Text>
            <Text style={s.footerText}>{'Aqui Tem Talento · aquitemtalento.com.br\n'}{today}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ alignItems: 'flex-end', marginRight: 7 }}>
              <Text style={s.footerRightLabel}>APOIO</Text>
              <Text style={{ fontSize: 7, color: LITE, lineHeight: 1.5, textAlign: 'right' }}>
                {'2 Destinos · Agência de Viagens\n2destinos.com.br · (66) 98102-1340'}
              </Text>
            </View>
            {LOGO_2DESTINOS && (
              <Image src={LOGO_2DESTINOS} style={{ width: 34, height: 34 }} />
            )}
          </View>
        </View>

      </Page>
    </Document>
  );
}
