import { Resend } from "resend";

const FROM = "Sr. Curriculo <noreply@aquitemtalento.com.br>";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY ?? "");
  return _resend;
}

export async function notificarNovoCadastro(nome: string, email: string): Promise<void> {
  const agora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  await getResend().emails.send({
    from: FROM,
    to: "tales.bogoni@gmail.com",
    subject: `Novo cadastro: ${nome}`,
    html: `<p><strong>Nome:</strong> ${nome}</p><p><strong>Email:</strong> ${email}</p><p><strong>Data/Hora:</strong> ${agora}</p>`,
  });
}

// ─── Envio de currículo ───────────────────────────────────────────────────────

export interface CvEmailPayload {
  emailDestino: string;
  assunto: string;
  candidato: {
    nome: string;
    email: string | null;
    telefone: string | null;
    whatsapp: string | null;
    linkedin: string | null;
    cidade: string | null;
    estado: string | null;
  };
  curriculo: {
    cargo_objetivo: string | null;
    titulo_interno: string;
    empresa_nome: string | null;
    resumo_profissional: string | null;
    pretensao_min: number | null;
    regime: string | null;
    modalidade: string | null;
  };
  experiencias: Array<{
    empresa: string; cargo: string; descricao: string | null;
    inicio: string; fim: string | null; atual: boolean;
  }>;
  formacoes: Array<{
    instituicao: string; curso: string; nivel: string | null;
    inicio: string | null; fim: string | null; atual: boolean;
  }>;
  habilidadesPorCategoria: Record<string, string[]>;
  idiomas: Array<{ nome: string; nivel: string }>;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtMesAno(raw: unknown): string {
  const m = String(raw ?? "").match(/^(\d{4})-(\d{2})/);
  if (!m) return "";
  const months = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  return `${months[parseInt(m[2]) - 1]}/${m[1]}`;
}

function fmtAno(raw: unknown): string {
  const m = String(raw ?? "").match(/^(\d{4})/);
  return m ? m[1] : "";
}

export async function enviarCurriculoEmail(p: CvEmailPayload): Promise<void> {
  const { emailDestino, assunto, candidato, curriculo, experiencias, formacoes, habilidadesPorCategoria, idiomas } = p;

  const cargo = esc(curriculo.cargo_objetivo || curriculo.titulo_interno);
  const empresa = curriculo.empresa_nome ? esc(curriculo.empresa_nome) : null;
  const pretensao = curriculo.pretensao_min
    ? curriculo.pretensao_min.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
    : null;
  const localizacao = [candidato.cidade, candidato.estado].filter(Boolean).map(s => esc(s!)).join(" — ");

  /* ── Experiências ── */
  const expRows = experiencias.slice(0, 5).map(e => `
    <tr><td style="padding:10px 0;border-bottom:1px solid #f1f5f9;">
      <div style="font-weight:700;font-size:14px;color:#111827;">${esc(e.cargo)}</div>
      <div style="font-size:13px;color:#2563eb;margin-top:2px;">${esc(e.empresa)}</div>
      <div style="font-size:12px;color:#6b7280;margin-top:2px;">${fmtMesAno(e.inicio)} — ${e.atual ? "Presente" : fmtMesAno(e.fim)}</div>
      ${e.descricao ? `<div style="font-size:13px;color:#4b5563;margin-top:5px;line-height:1.5;">${esc(e.descricao)}</div>` : ""}
    </td></tr>`).join("");

  /* ── Formação ── */
  const formRows = formacoes.slice(0, 3).map(f => `
    <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">
      <div style="font-weight:700;font-size:14px;color:#111827;">${esc(f.curso)}</div>
      <div style="font-size:13px;color:#2563eb;margin-top:2px;">${esc(f.instituicao)}${f.nivel ? ` · ${esc(f.nivel)}` : ""}</div>
      <div style="font-size:12px;color:#6b7280;">${fmtAno(f.inicio)}${(f.inicio && (f.fim || f.atual)) ? " — " : ""}${f.atual ? "Cursando" : fmtAno(f.fim)}</div>
    </td></tr>`).join("");

  /* ── Habilidades ── */
  const habChips = Object.entries(habilidadesPorCategoria)
    .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
    .map(([cat, items]) =>
      `<span style="display:inline-block;margin:3px 4px 3px 0;padding:4px 12px;background:#eff6ff;color:#1d4ed8;border-radius:20px;font-size:12px;"><strong>${esc(cat)}:</strong> ${items.map(esc).join(", ")}</span>`
    ).join("");

  /* ── Idiomas ── */
  const idiomaChips = idiomas.map(id =>
    `<span style="display:inline-block;margin:3px 4px 3px 0;padding:4px 12px;background:#f0fdf4;color:#166534;border-radius:20px;font-size:12px;"><strong>${esc(id.nome)}</strong> · ${esc(id.nivel)}</span>`
  ).join("");

  /* ── Info da vaga ── */
  const vagaCells = [
    pretensao ? `<td style="padding:10px 14px;background:#f8fafc;border-radius:8px;"><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Pretensão</div><div style="font-size:14px;font-weight:700;color:#111827;">${pretensao}</div></td>` : "",
    curriculo.regime ? `<td style="padding:10px 14px;background:#f8fafc;border-radius:8px;"><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Regime</div><div style="font-size:14px;font-weight:700;color:#111827;">${esc(curriculo.regime)}</div></td>` : "",
    curriculo.modalidade ? `<td style="padding:10px 14px;background:#f8fafc;border-radius:8px;"><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Modalidade</div><div style="font-size:14px;font-weight:700;color:#111827;">${esc(curriculo.modalidade)}</div></td>` : "",
  ].filter(Boolean).join('<td style="width:8px;"></td>');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1f5f9;padding:40px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10);">

  <!-- HEADER -->
  <tr>
    <td style="background:linear-gradient(135deg,#1e3a8a 0%,#2563eb 60%,#3b82f6 100%);padding:32px 40px 28px;">
      <div style="font-size:26px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;line-height:1.1;">Aqui Tem Talento</div>
      <div style="font-size:13px;color:#bfdbfe;margin-top:6px;letter-spacing:0.3px;">Conectando talentos às melhores oportunidades</div>
    </td>
  </tr>

  <!-- SAUDAÇÃO -->
  <tr>
    <td style="padding:36px 40px 0;">
      <p style="margin:0 0 14px;font-size:15px;color:#374151;line-height:1.7;">
        Prezado(a) Responsável pelo Recrutamento${empresa ? ` da <strong style="color:#1e3a8a;">${empresa}</strong>` : ""},
      </p>
      <p style="margin:0 0 14px;font-size:15px;color:#374151;line-height:1.7;">
        É com satisfação que encaminhamos o currículo de <strong>${esc(candidato.nome)}</strong>, que demonstrou interesse em integrar sua equipe na função de <strong style="color:#2563eb;">${cargo}</strong>${empresa ? ` em <strong>${empresa}</strong>` : ""}.
      </p>
      <p style="margin:0;font-size:15px;color:#374151;line-height:1.7;">
        Acreditamos que o perfil do candidato possui as qualificações necessárias para contribuir de forma significativa com os objetivos da sua organização.
      </p>
    </td>
  </tr>

  ${curriculo.resumo_profissional ? `
  <!-- RESUMO -->
  <tr>
    <td style="padding:24px 40px 0;">
      <div style="background:#f0f7ff;border-left:4px solid #2563eb;padding:16px 20px;border-radius:0 10px 10px 0;">
        <div style="font-size:10px;font-weight:700;color:#2563eb;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:8px;">Sobre o Candidato</div>
        <p style="margin:0;font-size:14px;color:#1e3a5f;line-height:1.7;font-style:italic;">"${esc(curriculo.resumo_profissional)}"</p>
      </div>
    </td>
  </tr>` : ""}

  <!-- CARD DO CANDIDATO -->
  <tr>
    <td style="padding:28px 40px 0;">
      <div style="background:linear-gradient(135deg,#1e3a8a,#2563eb);border-radius:12px;padding:24px 28px;">
        <div style="font-size:10px;font-weight:700;color:#93c5fd;letter-spacing:1.8px;text-transform:uppercase;margin-bottom:12px;">Dados do Candidato</div>
        <div style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:4px;">${esc(candidato.nome)}</div>
        <div style="font-size:14px;color:#bfdbfe;margin-bottom:14px;">${cargo}</div>
        <table cellpadding="0" cellspacing="0" border="0">
          ${candidato.email ? `<tr><td style="padding:3px 0;font-size:13px;color:#dbeafe;">✉&nbsp;&nbsp;<a href="mailto:${esc(candidato.email)}" style="color:#dbeafe;text-decoration:none;">${esc(candidato.email)}</a></td></tr>` : ""}
          ${candidato.telefone ? `<tr><td style="padding:3px 0;font-size:13px;color:#dbeafe;">📞&nbsp;&nbsp;${esc(candidato.telefone)}</td></tr>` : ""}
          ${candidato.whatsapp && candidato.whatsapp !== candidato.telefone ? `<tr><td style="padding:3px 0;font-size:13px;color:#dbeafe;">💬&nbsp;&nbsp;WhatsApp: ${esc(candidato.whatsapp)}</td></tr>` : ""}
          ${localizacao ? `<tr><td style="padding:3px 0;font-size:13px;color:#dbeafe;">📍&nbsp;&nbsp;${localizacao}</td></tr>` : ""}
          ${candidato.linkedin ? `<tr><td style="padding:3px 0;font-size:13px;color:#dbeafe;">🔗&nbsp;&nbsp;${esc(candidato.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//,"linkedin.com/in/"))}</td></tr>` : ""}
        </table>
      </div>
    </td>
  </tr>

  ${vagaCells ? `
  <!-- INFO DA CANDIDATURA -->
  <tr>
    <td style="padding:24px 40px 0;">
      <div style="font-size:10px;font-weight:700;color:#9ca3af;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:14px;">Informações da Candidatura</div>
      <table cellpadding="0" cellspacing="0" border="0"><tr>${vagaCells}</tr></table>
    </td>
  </tr>` : ""}

  ${expRows ? `
  <!-- EXPERIÊNCIA -->
  <tr>
    <td style="padding:28px 40px 0;">
      <div style="font-size:10px;font-weight:700;color:#9ca3af;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:14px;">Experiência Profissional</div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0">${expRows}</table>
    </td>
  </tr>` : ""}

  ${formRows ? `
  <!-- FORMAÇÃO -->
  <tr>
    <td style="padding:24px 40px 0;">
      <div style="font-size:10px;font-weight:700;color:#9ca3af;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:14px;">Formação Acadêmica</div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0">${formRows}</table>
    </td>
  </tr>` : ""}

  ${habChips ? `
  <!-- HABILIDADES -->
  <tr>
    <td style="padding:24px 40px 0;">
      <div style="font-size:10px;font-weight:700;color:#9ca3af;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:12px;">Habilidades</div>
      <div>${habChips}</div>
    </td>
  </tr>` : ""}

  ${idiomaChips ? `
  <!-- IDIOMAS -->
  <tr>
    <td style="padding:16px 40px 0;">
      <div style="font-size:10px;font-weight:700;color:#9ca3af;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:12px;">Idiomas</div>
      <div>${idiomaChips}</div>
    </td>
  </tr>` : ""}

  <!-- RESPONDER AO CANDIDATO -->
  <tr>
    <td style="padding:28px 40px 0;">
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:18px 22px;">
        <div style="font-size:10px;font-weight:700;color:#166534;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px;">Como entrar em contato</div>
        <p style="margin:0;font-size:14px;color:#15803d;line-height:1.65;">
          Para dar retorno ao candidato, responda diretamente esta mensagem ou utilize o email
          ${candidato.email ? `<strong>${esc(candidato.email)}</strong>` : "informado acima"}.
          ${candidato.telefone ? `Também disponível pelo telefone <strong>${esc(candidato.telefone)}</strong>.` : ""}
        </p>
      </div>
    </td>
  </tr>

  <!-- ASSINATURA -->
  <tr>
    <td style="padding:32px 40px 36px;">
      <p style="margin:0 0 6px;font-size:14px;color:#6b7280;">Atenciosamente,</p>
      <p style="margin:0 0 2px;font-size:16px;font-weight:800;color:#1e3a8a;">Equipe Aqui Tem Talento</p>
      <p style="margin:0;font-size:13px;color:#9ca3af;">aquitemtalento.com.br</p>
    </td>
  </tr>

  <!-- RODAPÉ -->
  <tr>
    <td style="background:#f8fafc;padding:18px 40px;border-top:1px solid #e5e7eb;">
      <p style="margin:0;font-size:11px;color:#9ca3af;line-height:1.7;text-align:center;">
        Este email foi encaminhado pela plataforma <strong>Aqui Tem Talento</strong> a pedido do candidato.<br>
        Para responder ao candidato, utilize: ${candidato.email ? `<strong>${esc(candidato.email)}</strong>` : "o contato informado acima"}
      </p>
    </td>
  </tr>

</table>
</td></tr>
</table>
</body>
</html>`;

  await getResend().emails.send({
    from: FROM,
    to: emailDestino,
    ...(candidato.email ? { cc: [candidato.email] } : {}),
    ...(candidato.email ? { reply_to: candidato.email } : {}),
    subject: assunto,
    html,
  });
}
