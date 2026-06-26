"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { encerrarConta } from "@/app/actions/auth";

type Tab = "sobre" | "termos" | "encerrar";

interface Props {
  isLoggedIn: boolean;
}

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

const sectionCls = "space-y-3 text-sm text-[#374151] dark:text-gray-300 leading-relaxed";
const h2Cls = "text-base font-semibold font-display text-[#111827] dark:text-white mb-2";
const listCls = "list-disc pl-5 space-y-1";

export default function SobreTabs({ isLoggedIn }: Props) {
  const [tab, setTab] = useState<Tab>("sobre");
  const [typed, setTyped] = useState("");
  const [codeError, setCodeError] = useState("");
  const [busy, setBusy] = useState(false);
  const code = useMemo(() => generateCode(), []);

  const tabs: { id: Tab; label: string }[] = [
    { id: "sobre", label: "Sobre" },
    { id: "termos", label: "Termos de Uso" },
    ...(isLoggedIn ? [{ id: "encerrar" as Tab, label: "Encerrar conta" }] : []),
  ];

  async function handleEncerrar() {
    if (typed.trim().toUpperCase() !== code) {
      setCodeError("Código incorreto. Verifique e tente novamente.");
      return;
    }
    setCodeError("");
    setBusy(true);
    await encerrarConta();
  }

  const tabBtnCls = (id: Tab) =>
    `px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
      tab === id
        ? "bg-[#2563EB] text-white"
        : "text-[#374151] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
    }`;

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-gray-100 dark:bg-[#0F172A] rounded-xl w-fit">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={tabBtnCls(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Sobre */}
      {tab === "sobre" && (
        <div className="space-y-5 text-sm text-[#374151] dark:text-gray-300 leading-relaxed">
          <p>
            O <strong className="text-[#111827] dark:text-white">Aqui Tem Talento</strong> é uma plataforma brasileira
            de criação e gestão de currículos profissionais. Nosso objetivo é conectar talentos a oportunidades,
            oferecendo ferramentas simples e eficientes para montar, personalizar e compartilhar seu currículo.
          </p>
          <p>
            Com nossa plataforma você pode cadastrar experiências profissionais, formação acadêmica, habilidades,
            trabalhos voluntários e idiomas — tudo organizado e pronto para ser enviado a empregadores.
          </p>
          <p>
            Contas gratuitas têm acesso completo à criação de currículos. A plataforma é financiada por anúncios e
            compartilhamento de dados com parceiros, conforme os{" "}
            <button type="button" onClick={() => setTab("termos")} className="text-[#2563EB] hover:underline font-medium">
              Termos de Uso
            </button>
            .
          </p>
          <p className="text-xs text-[#6B7280] dark:text-gray-400">Versão 1.0 · © {new Date().getFullYear()} Aqui Tem Talento</p>
        </div>
      )}

      {/* Termos de Uso */}
      {tab === "termos" && (
        <div className="space-y-7 max-h-[60vh] overflow-y-auto pr-2">
          <section className={sectionCls}>
            <h2 className={h2Cls}>1. Sobre a plataforma</h2>
            <p>
              A plataforma <strong>Aqui Tem Talento</strong> (<strong>aquitemtalento.com.br</strong>) é um serviço de
              criação e gestão de currículos profissionais em formato digital e PDF, operado por seus mantenedores
              ("nós" ou "a plataforma"). Ao se cadastrar e utilizar nossos serviços, você ("usuário") declara ter lido,
              compreendido e concordado integralmente com estes Termos de Uso e Política de Dados.
            </p>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>2. Cadastro e conta</h2>
            <p>
              Para utilizar a plataforma é necessário criar uma conta com e-mail e senha. Você é responsável pela
              veracidade das informações fornecidas e pela segurança de suas credenciais. Cada pessoa pode ter apenas
              uma conta ativa. Contas com dados falsos ou fraudulentos poderão ser encerradas a qualquer momento.
            </p>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>3. Uso do serviço</h2>
            <p>A plataforma permite ao usuário:</p>
            <ul className={listCls}>
              <li>Cadastrar e atualizar seu perfil profissional;</li>
              <li>Gerar currículos personalizados em PDF;</li>
              <li>Gerenciar múltiplas versões de currículo para diferentes oportunidades.</li>
            </ul>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>4. Coleta de dados</h2>
            <p>Para a prestação do serviço, coletamos:</p>
            <ul className={listCls}>
              <li><strong>Dados de cadastro:</strong> nome completo, e-mail e senha (criptografada);</li>
              <li><strong>Dados de perfil:</strong> telefone, localização, experiências, formação, habilidades e mais;</li>
              <li><strong>Dados de uso:</strong> registros de acesso e datas de atualização;</li>
              <li><strong>Dados técnicos:</strong> IP, tipo de navegador e dispositivo.</li>
            </ul>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>5. Uso dos dados</h2>
            <p>Os dados coletados são utilizados para:</p>
            <ul className={listCls}>
              <li>Gerar e disponibilizar seus currículos;</li>
              <li>Melhorar continuamente a plataforma;</li>
              <li>Enviar notificações relacionadas ao serviço;</li>
              <li>Cumprir obrigações legais e regulatórias.</li>
            </ul>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>6. Compartilhamento de dados com parceiros e publicidade</h2>
            <p>
              Ao utilizar a plataforma na modalidade gratuita, o usuário autoriza expressamente o compartilhamento de
              seus dados de perfil profissional com quaisquer parceiros da plataforma, incluindo mas não se limitando
              a: recrutadores, plataformas de emprego, anunciantes, prestadores de serviços educacionais e demais
              parceiros comerciais.
            </p>
            <ul className={listCls}>
              <li>
                <strong>Compartilhamento amplo com parceiros:</strong> nome, área de atuação, localização, habilidades
                e nível de formação poderão ser compartilhados com qualquer parceiro da plataforma, para fins de
                apresentação de oportunidades de trabalho, serviços e ofertas comerciais relacionadas à sua carreira.
              </li>
              <li>
                <strong>Envio de comunicações publicitárias:</strong> seu e-mail poderá ser utilizado para campanhas
                de parceiros comerciais, incluindo cursos, ferramentas e serviços de desenvolvimento profissional.
              </li>
              <li>
                <strong>Segmentação e personalização:</strong> seus dados poderão ser usados para personalizar e
                segmentar publicidade dentro e fora da plataforma, por nós ou por parceiros autorizados.
              </li>
            </ul>
            <p className="text-xs text-[#6B7280] dark:text-gray-400">
              Para cancelar comunicações publicitárias, contate-nos pelo e-mail informado na seção 11.
            </p>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>7. Segurança dos dados</h2>
            <p>
              Adotamos medidas técnicas para proteger seus dados: criptografia de senhas, HTTPS e controle de acesso
              por perfil. Nenhum sistema é 100% seguro, mas nos comprometemos com a proteção diligente das informações.
            </p>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>8. Retenção e exclusão de dados</h2>
            <p>
              Seus dados serão mantidos enquanto sua conta estiver ativa. Ao encerrar a conta, os dados pessoais
              identificáveis serão removidos em até 30 dias, salvo obrigação legal.
            </p>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>9. Direitos do usuário (LGPD)</h2>
            <p>Nos termos da Lei nº 13.709/2018, você tem direito a:</p>
            <ul className={listCls}>
              <li>Confirmar a existência de tratamento dos seus dados;</li>
              <li>Acessar, corrigir ou atualizar seus dados pelo painel;</li>
              <li>Solicitar anonimização, bloqueio ou eliminação de dados desnecessários;</li>
              <li>Revogar o consentimento para fins específicos (como publicidade);</li>
              <li>Solicitar a portabilidade dos dados;</li>
              <li>Obter informações sobre com quais parceiros seus dados foram compartilhados.</li>
            </ul>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>10. Alterações nestes termos</h2>
            <p>
              Estes Termos poderão ser atualizados a qualquer momento. Em alterações relevantes, notificaremos pelo
              e-mail cadastrado com antecedência mínima de 15 dias. O uso continuado implica aceitação dos novos termos.
            </p>
          </section>

          <section className={sectionCls}>
            <h2 className={h2Cls}>11. Contato</h2>
            <p>
              Para exercer seus direitos ou esclarecer dúvidas, entre em contato:{" "}
              <a href="mailto:aquarela.viagensinteligentes@gmail.com" className="text-[#2563EB] hover:underline">
                aquarela.viagensinteligentes@gmail.com
              </a>
            </p>
          </section>
        </div>
      )}

      {/* Encerrar conta */}
      {tab === "encerrar" && isLoggedIn && (
        <div className="max-w-md space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[#111827] dark:text-white mb-1">Encerrar conta</h2>
            <p className="text-sm text-[#374151] dark:text-gray-300 leading-relaxed">
              Esta ação irá desativar permanentemente sua conta. Você não conseguirá mais fazer login com este e-mail.
              Seus dados serão removidos em até 30 dias conforme os Termos de Uso.
            </p>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-700 rounded-xl">
            <p className="text-xs text-[#6B7280] dark:text-gray-400 mb-2">Para confirmar, digite o código abaixo:</p>
            <p className="text-2xl font-mono font-bold tracking-[0.25em] text-[#111827] dark:text-white select-none">
              {code}
            </p>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={typed}
              onChange={(e) => { setTyped(e.target.value.toUpperCase()); setCodeError(""); }}
              placeholder="Digite o código acima"
              maxLength={6}
              className="w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition text-sm font-mono tracking-widest uppercase"
            />

            {codeError && (
              <p className="text-sm text-red-600 dark:text-red-400">{codeError}</p>
            )}

            <button
              type="button"
              onClick={handleEncerrar}
              disabled={busy || typed.length < 6}
              className="w-full h-11 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              {busy ? "Encerrando…" : "Confirmar encerramento da conta"}
            </button>

            <button
              type="button"
              onClick={() => setTab("sobre")}
              className="w-full h-11 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
