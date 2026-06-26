import type { CvData } from '@/app/components/CurriculoPdfDoc';
import { generateCvHtml } from './cv-html';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodeFs = require('fs') as { readFileSync: (p: string) => Buffer };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodePath = require('path') as { join: (...a: string[]) => string };

let LOGO_2DEST: string | null = null;
try {
  const buf = nodeFs.readFileSync(nodePath.join(process.cwd(), 'public', 'logo_2destinos.png'));
  LOGO_2DEST = `data:image/png;base64,${buf.toString('base64')}`;
} catch { /* logo unavailable */ }

function toSlug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/gi, '')
    .trim()
    .replace(/\s+/g, '_');
}

async function fetchImageBase64(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const ab = await res.arrayBuffer();
    const ct = res.headers.get('content-type') ?? 'image/jpeg';
    return `data:${ct};base64,${Buffer.from(ab).toString('base64')}`;
  } catch {
    return null;
  }
}

function makeFooter(today: string): string {
  const logo = LOGO_2DEST
    ? `<img src="${LOGO_2DEST}" style="width:26px;height:26px;flex-shrink:0;">`
    : '';
  return `<div style="width:100%;padding:4px 14mm 0;border-top:0.5px solid #E5E7EB;display:flex;justify-content:space-between;align-items:center;font-family:Arial,sans-serif;">
<div>
  <div style="font-size:6.5pt;font-weight:bold;color:#6B7280;letter-spacing:1px;margin-bottom:2px;">CURRÍCULO GERADO POR</div>
  <div style="font-size:7pt;color:#374151;line-height:1.5;">Aqui Tem Talento · aquitemtalento.com.br</div>
  <div style="font-size:7pt;color:#374151;">${today}</div>
</div>
<div style="display:flex;align-items:center;gap:6px;">
  <div style="text-align:right;">
    <div style="font-size:6.5pt;font-weight:bold;color:#6B7280;letter-spacing:1px;margin-bottom:2px;">APOIO</div>
    <div style="font-size:7pt;color:#374151;line-height:1.5;">2 Destinos · Agência de Viagens</div>
    <div style="font-size:7pt;color:#374151;">2destinos.com.br · (66) 98102-1340</div>
  </div>
  ${logo}
</div>
</div>`;
}

export async function renderCvPdf(data: CvData): Promise<{ buffer: Buffer; filename: string }> {
  const { default: puppeteer } = await import('puppeteer-core');

  const fotoBase64 = data.pessoa.foto_url ? await fetchImageBase64(data.pessoa.foto_url) : null;
  const html = generateCvHtml(data, fotoBase64);
  const today = new Date().toLocaleDateString('pt-BR');

  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? '/usr/bin/chromium-browser',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-first-run',
      '--no-zygote',
    ],
    headless: true,
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const pdfBuf = await page.pdf({
      format: 'A4',
      margin: { top: '12mm', right: '14mm', bottom: '22mm', left: '14mm' },
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: makeFooter(today),
    });

    const nome = toSlug(data.pessoa.nome_completo);
    const cargo = toSlug(data.curriculo.cargo_objetivo ?? data.curriculo.titulo_interno);

    return {
      buffer: Buffer.from(pdfBuf),
      filename: `${nome}_${cargo}.pdf`,
    };
  } finally {
    await browser.close();
  }
}
