"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Para quem é", href: "#para-quem" },
];

const STEPS = [
  { emoji: "📝", step: "01", title: "Cadastre seus dados", desc: "Nome, experiências, formação e habilidades — preencha uma vez só" },
  { emoji: "🎨", step: "02", title: "Gere seu currículo", desc: "Escolha o modelo e personalize para cada oportunidade" },
  { emoji: "📄", step: "03", title: "Baixe o PDF", desc: "Currículo profissional pronto, formatado e sem erros" },
];

const AUDIENCES = [
  { emoji: "🎓", borderColor: "#2563EB", title: "Quem está começando", desc: "Primeiro emprego ou estágio, sem experiência acumulada" },
  { emoji: "🔄", borderColor: "#10B981", title: "Quem quer mudar de área", desc: "Currículo adaptado para cada oportunidade diferente" },
  { emoji: "📈", borderColor: "#F59E0B", title: "Quem quer crescer", desc: "Múltiplas versões para múltiplas vagas ao mesmo tempo" },
];

const RESUME_SKILLS = ["Google Ads", "Meta Ads", "Canva", "Excel", "Social Media", "SEO"];

function SunIcon() {
  return (
    <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" clipRule="evenodd" />
    </svg>
  );
}

interface Props {
  ctaHref: string;
  ctaLabel: string;
  panelHref: string;
  panelLabel: string;
}

export default function LandingContent({ ctaHref, ctaLabel, panelHref, panelLabel }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = saved ? saved === "dark" : prefersDark;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        hamburgerRef.current && !hamburgerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <div className="min-h-screen text-[#111827] dark:text-gray-100 bg-white dark:bg-[#0F172A]">

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            <Link href="/" className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo_aquitemtalento.jpg" alt="" className="h-9 w-9 rounded-xl object-cover" />
              <span className="text-xl font-bold font-display text-[#2563EB]">Aqui Tem</span>
              <span className="text-xl font-bold font-display text-[#111827] dark:text-white">Talento</span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href}
                  className="text-sm font-medium text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white transition-colors">
                  {link.label}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={toggleTheme}
                aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>
              <Link href={panelHref}
                className="min-h-[44px] px-5 inline-flex items-center border border-[#2563EB] text-[#2563EB] rounded-2xl text-sm font-medium hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors">
                {panelLabel}
              </Link>
              <Link href={ctaHref}
                className="min-h-[44px] px-5 inline-flex items-center bg-[#2563EB] text-white rounded-2xl text-sm font-semibold hover:bg-[#1D4ED8] transition-colors shadow-md">
                {ctaLabel}
              </Link>
            </div>

            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={toggleTheme}
                aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>
              <button
                ref={hamburgerRef}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {menuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div id="mobile-menu" ref={menuRef}
              className="md:hidden border-t border-gray-100 dark:border-gray-800 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
                  className="min-h-[44px] px-4 flex items-center text-sm font-medium text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors">
                  {link.label}
                </a>
              ))}
              <div className="pt-3 mt-1 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-2">
                <Link href={panelHref} onClick={() => setMenuOpen(false)}
                  className="min-h-[44px] flex items-center justify-center border border-[#2563EB] text-[#2563EB] rounded-2xl text-sm font-medium hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors">
                  {panelLabel}
                </Link>
                <Link href={ctaHref} onClick={() => setMenuOpen(false)}
                  className="min-h-[44px] flex items-center justify-center bg-[#2563EB] text-white rounded-2xl text-sm font-semibold hover:bg-[#1D4ED8] transition-colors">
                  {ctaLabel}
                </Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* ── HERO ── */}
      <section className="bg-gradient-to-b from-white to-[#F0F9FF] dark:from-[#0F172A] dark:to-[#162032] pt-14 pb-16 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:gap-16">

            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-[#EFF6FF] dark:bg-blue-900/20 text-[#2563EB] text-xs font-semibold px-3 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] inline-block" />
                PDF profissional · Gratuito · Sem instalação
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold font-display text-[#111827] dark:text-white leading-tight tracking-tight">
                Seu currículo pronto{" "}
                <span className="text-[#2563EB]">em minutos.</span>
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#6B7280] dark:text-gray-400 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Preencha seus dados, gere um PDF com layout profissional e faça o download. Sem precisar do Word, sem complicação.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#374151] dark:text-gray-300 max-w-xs mx-auto lg:mx-0 text-left">
                {[
                  "Preencha seus dados uma única vez",
                  "PDF gerado com layout profissional",
                  "Baixe e envie para qualquer vaga",
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5">
                    <span className="w-5 h-5 shrink-0 rounded-full bg-[#D1FAE5] dark:bg-green-900/30 text-[#10B981] flex items-center justify-center text-xs font-bold">✓</span>
                    {feat}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link href={ctaHref}
                  className="min-h-[44px] px-7 py-3 flex items-center justify-center bg-[#2563EB] text-white rounded-2xl font-semibold text-base hover:bg-[#1D4ED8] transition-colors shadow-md">
                  {ctaLabel}
                </Link>
                <a href="#como-funciona"
                  className="min-h-[44px] px-7 py-3 flex items-center justify-center border border-gray-300 dark:border-gray-600 text-[#6B7280] dark:text-gray-400 rounded-2xl font-medium text-base hover:border-[#111827] dark:hover:border-gray-400 hover:text-[#111827] dark:hover:text-white transition-colors">
                  Ver como funciona
                </a>
              </div>
            </div>

            {/* ── Resume Document Preview ── */}
            <div className="mt-12 lg:mt-0 flex-1 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[360px]">
                {/* Stacked page effect */}
                <div className="absolute -bottom-2 -right-2 w-full h-full bg-gray-200 dark:bg-gray-700 rounded-xl" />
                <div className="absolute -bottom-1 -right-1 w-full h-full bg-gray-100 dark:bg-gray-600 rounded-xl" />

                {/* Main document card */}
                <div className="relative bg-white rounded-xl shadow-2xl overflow-hidden text-[#1a1a1a] select-none">

                  {/* CV Header — blue bar */}
                  <div className="bg-[#2563EB] px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-white/25 flex items-center justify-center text-white font-bold text-base shrink-0 font-display">
                        MO
                      </div>
                      <div className="text-white min-w-0">
                        <div className="text-sm font-bold leading-tight font-display">Maria Oliveira</div>
                        <div className="text-[11px] text-blue-200 mt-0.5">Analista de Marketing Digital</div>
                        <div className="flex flex-wrap gap-x-3 mt-1 text-[10px] text-blue-100">
                          <span>✉ maria@email.com</span>
                          <span>📱 (65) 9 9999-0000</span>
                          <span>📍 Cuiabá, MT</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CV Body */}
                  <div className="px-5 py-4 space-y-3.5">

                    {/* Objetivo */}
                    <div>
                      <div className="text-[9px] font-bold text-[#2563EB] uppercase tracking-[0.12em] border-b border-[#2563EB]/25 pb-0.5 mb-1.5">
                        Objetivo Profissional
                      </div>
                      <p className="text-[10px] text-gray-600 leading-snug">
                        Profissional com 3 anos em marketing digital, focada em crescimento de marcas online e gestão de campanhas pagas.
                      </p>
                    </div>

                    {/* Experiência */}
                    <div>
                      <div className="text-[9px] font-bold text-[#2563EB] uppercase tracking-[0.12em] border-b border-[#2563EB]/25 pb-0.5 mb-1.5">
                        Experiência Profissional
                      </div>
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between items-baseline">
                            <span className="text-[10px] font-semibold text-[#1a1a1a]">Analista de Marketing</span>
                            <span className="text-[9px] text-gray-400 shrink-0 ml-2">2022 – atual</span>
                          </div>
                          <div className="text-[9px] text-gray-500 mb-1">Empresa ABC · Cuiabá, MT</div>
                          <ul className="space-y-0.5 text-[9px] text-gray-600">
                            <li className="flex gap-1.5"><span className="text-[#2563EB] shrink-0 mt-px">▸</span>Gestão de campanhas no Google Ads e Meta Ads</li>
                            <li className="flex gap-1.5"><span className="text-[#2563EB] shrink-0 mt-px">▸</span>Crescimento de 40% no engajamento em 6 meses</li>
                          </ul>
                        </div>
                        <div>
                          <div className="flex justify-between items-baseline">
                            <span className="text-[10px] font-semibold text-[#1a1a1a]">Assistente de Comunicação</span>
                            <span className="text-[9px] text-gray-400 shrink-0 ml-2">2020 – 2022</span>
                          </div>
                          <div className="text-[9px] text-gray-500">Startup XYZ · Cuiabá, MT</div>
                        </div>
                      </div>
                    </div>

                    {/* Formação */}
                    <div>
                      <div className="text-[9px] font-bold text-[#2563EB] uppercase tracking-[0.12em] border-b border-[#2563EB]/25 pb-0.5 mb-1.5">
                        Formação Acadêmica
                      </div>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-[10px] font-semibold text-[#1a1a1a]">Bacharelado em Administração</div>
                          <div className="text-[9px] text-gray-500">Universidade Federal de Mato Grosso (UFMT)</div>
                        </div>
                        <span className="text-[9px] text-gray-400 shrink-0 ml-2">2021</span>
                      </div>
                    </div>

                    {/* Habilidades */}
                    <div>
                      <div className="text-[9px] font-bold text-[#2563EB] uppercase tracking-[0.12em] border-b border-[#2563EB]/25 pb-0.5 mb-1.5">
                        Habilidades
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {RESUME_SKILLS.map((skill) => (
                          <span key={skill} className="text-[9px] bg-[#EFF6FF] text-[#2563EB] px-1.5 py-0.5 rounded font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Download badge */}
                  <div className="mx-4 mb-4 bg-[#D1FAE5] rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-[9px] text-gray-500 font-medium">curriculo-maria-oliveira.pdf</span>
                    <span className="text-[9px] font-bold text-[#065F46] flex items-center gap-1">
                      <svg className="w-3 h-3 text-[#10B981]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                      </svg>
                      Pronto para baixar
                    </span>
                  </div>
                </div>

                {/* Floating label */}
                <div className="absolute -top-3 -right-3 bg-[#F59E0B] text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md rotate-3">
                  Modelo real
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ── COMO FUNCIONA ── */}
      <section id="como-funciona" className="py-16 lg:py-24 bg-white dark:bg-[#0F172A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-[#111827] dark:text-white">
              Como funciona
            </h2>
            <p className="mt-3 text-[#6B7280] dark:text-gray-400">Do zero ao PDF em menos de 10 minutos.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {STEPS.map((item) => (
              <div key={item.step}
                className="bg-white dark:bg-[#1E293B] border border-gray-100 dark:border-gray-700 rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{item.emoji}</div>
                <div className="text-xs font-bold text-[#2563EB] tracking-widest uppercase mb-2">Passo {item.step}</div>
                <h3 className="font-semibold font-display text-[#111827] dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-[#6B7280] dark:text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PARA QUEM É ── */}
      <section id="para-quem" className="py-16 lg:py-24 bg-[#F0F9FF] dark:bg-[#162032]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-[#111827] dark:text-white">
              Para quem é
            </h2>
            <p className="mt-3 text-[#6B7280] dark:text-gray-400">A plataforma foi feita para você.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {AUDIENCES.map((item) => (
              <div key={item.title}
                className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-1.5" style={{ backgroundColor: item.borderColor }} />
                <div className="p-6">
                  <div className="text-4xl mb-4">{item.emoji}</div>
                  <h3 className="font-semibold font-display text-[#111827] dark:text-white text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ── CTA FINAL ── */}
      <section className="py-16 lg:py-24 bg-[#2563EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-white mb-4">
            Seu currículo profissional em minutos.
          </h2>
          <p className="text-blue-200 text-base sm:text-lg mb-10 max-w-md mx-auto leading-relaxed">
            Crie sua conta, preencha seus dados e baixe o PDF. Gratuito, sem enrolação.
          </p>
          <Link href={ctaHref}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-10 py-4 bg-white text-[#2563EB] rounded-2xl font-bold text-lg hover:bg-blue-50 transition-colors shadow-md">
            {ctaLabel}
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#111827] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
            <Link href="/" className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo_aquitemtalento.jpg" alt="" className="h-8 w-8 rounded-xl object-cover" />
              <span className="font-bold font-display text-lg text-[#2563EB]">Aqui Tem</span>
              <span className="font-bold font-display text-lg text-white">Talento</span>
            </Link>
            <div className="flex flex-wrap justify-center gap-6">
              {[
                { label: "Termos de uso", href: "/termos" },
                { label: "Privacidade", href: "/privacidade" },
                { label: "Contato", href: "/contato" },
              ].map((link) => (
                <Link key={link.href} href={link.href}
                  className="text-sm text-gray-400 hover:text-white transition-colors min-h-[44px] flex items-center">
                  {link.label}
                </Link>
              ))}
              <a
                href="https://instagram.com/aquitemtalento.oficial"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-400 hover:text-white transition-colors min-h-[44px] flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                @aquitemtalento.oficial
              </a>
            </div>
            <p className="text-sm text-gray-500 text-center">
              © {new Date().getFullYear()} Aqui Tem Talento. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
