"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";

const STEPS = [
  { num: "01", label: "PREENCHE", title: "Formulário simples", desc: "Seus dados de um jeito que qualquer pessoa entende. Sem jargão de RH, sem campo desnecessário." },
  { num: "02", label: "GERA",     title: "A plataforma monta tudo", desc: "Formatação, layout, tipografia. A gente cuida disso — você só revisa." },
  { num: "03", label: "REVISA",   title: "Visualize antes de salvar", desc: "Veja como o currículo vai aparecer para o recrutador antes de baixar." },
  { num: "04", label: "BAIXA",    title: "PDF pronto para enviar", desc: "Sem marca d'água. Sem custo. Parece feito por designer." },
];

const AUDIENCES = [
  { title: "Quem está começando", desc: "Primeiro emprego ou estágio. A gente ajuda a mostrar o que você tem, mesmo sem muita experiência acumulada." },
  { title: "Quem quer mudar de área", desc: "Cria um currículo novo para cada oportunidade, com foco no que a vaga pede." },
  { title: "Quem quer crescer", desc: "Múltiplas versões para múltiplas vagas — tudo organizado num lugar só." },
];

const RESUME_SKILLS = ["Google Ads", "Meta Ads", "Canva", "Excel", "Social Media", "SEO"];

interface Props {
  ctaHref: string;
  ctaLabel: string;
  panelHref: string;
  panelLabel: string;
}

export default function LandingContent({ ctaHref, ctaLabel, panelHref, panelLabel }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        hamburgerRef.current && !hamburgerRef.current.contains(e.target as Node)
      ) setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <div className="min-h-screen" style={{ fontFamily: "var(--font-plus-jakarta), sans-serif" }}>

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-50" style={{ backgroundColor: "#1B2E22", borderBottom: "1px solid #243B2C" }}>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo_aquitemtalento.jpg" alt="" className="h-8 w-8 rounded-lg object-cover" />
              <span className="text-base font-bold" style={{ color: "#F5F0E4" }}>Aqui Tem</span>
              <span className="text-base font-bold" style={{ color: "#5AE082" }}>Talento</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              <a href="#como-funciona" className="text-sm font-medium transition-colors" style={{ color: "#9DC9AC" }}
                onMouseOver={e => (e.currentTarget.style.color = "#F5F0E4")}
                onMouseOut={e => (e.currentTarget.style.color = "#9DC9AC")}>
                Como funciona
              </a>
              <a href="#para-quem" className="text-sm font-medium transition-colors" style={{ color: "#9DC9AC" }}
                onMouseOver={e => (e.currentTarget.style.color = "#F5F0E4")}
                onMouseOut={e => (e.currentTarget.style.color = "#9DC9AC")}>
                Para quem é
              </a>
            </div>

            {/* Desktop actions */}
            <div className="hidden md:flex items-center gap-3">
              <Link href={panelHref}
                className="h-10 px-5 inline-flex items-center rounded-xl text-sm font-semibold transition-colors border"
                style={{ borderColor: "#9DC9AC", color: "#9DC9AC" }}
                onMouseOver={e => { e.currentTarget.style.backgroundColor = "rgba(157,201,172,0.1)"; }}
                onMouseOut={e => { e.currentTarget.style.backgroundColor = ""; }}>
                {panelLabel}
              </Link>
              <Link href={ctaHref}
                className="h-10 px-5 inline-flex items-center rounded-xl text-sm font-bold transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#5AE082", color: "#1B2E22" }}>
                {ctaLabel}
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              ref={hamburgerRef}
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              className="md:hidden h-11 w-11 flex items-center justify-center rounded-xl"
              style={{ color: "#9DC9AC" }}>
              {menuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile menu */}
          {menuOpen && (
            <div ref={menuRef} className="md:hidden py-4 flex flex-col gap-2" style={{ borderTop: "1px solid #243B2C" }}>
              {[{ label: "Como funciona", href: "#como-funciona" }, { label: "Para quem é", href: "#para-quem" }].map(l => (
                <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium" style={{ color: "#9DC9AC" }}>
                  {l.label}
                </a>
              ))}
              <div className="flex flex-col gap-2 pt-3" style={{ borderTop: "1px solid #243B2C" }}>
                <Link href={panelHref} onClick={() => setMenuOpen(false)}
                  className="h-11 flex items-center justify-center rounded-xl text-sm font-semibold border"
                  style={{ borderColor: "#9DC9AC", color: "#9DC9AC" }}>
                  {panelLabel}
                </Link>
                <Link href={ctaHref} onClick={() => setMenuOpen(false)}
                  className="h-11 flex items-center justify-center rounded-xl text-sm font-bold"
                  style={{ backgroundColor: "#5AE082", color: "#1B2E22" }}>
                  {ctaLabel}
                </Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* ── HERO ── */}
      <section style={{ backgroundColor: "#1B2E22", paddingTop: "80px", paddingBottom: "96px" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:gap-16">

            {/* Left — copy */}
            <div className="flex-1 text-center lg:text-left">

              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 mb-6 text-xs font-bold uppercase tracking-widest"
                style={{ backgroundColor: "rgba(90,224,130,0.12)", color: "#5AE082", border: "1px solid rgba(90,224,130,0.25)" }}>
                <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: "#5AE082" }} />
                PDF gratuito · Sem marca d&apos;água · Sem instalação
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-tight mb-6"
                style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", color: "#F5F0E4", letterSpacing: "-0.02em" }}>
                Em 10 minutos você tem um currículo que{" "}
                <span className="italic" style={{ color: "#5AE082" }}>abre portas.</span>
              </h1>

              {/* Sub */}
              <p className="text-base sm:text-lg leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0" style={{ color: "#9DC9AC" }}>
                Preencha seus dados, escolha o modelo e baixe um PDF profissional — do jeito que as empresas querem ver.
                Completamente grátis, sem cadastro complicado, sem limite de downloads.
              </p>

              {/* Feature list */}
              <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-10 justify-center lg:justify-start">
                {["Sem custo. Sem surpresa.", "Sem marca d'água.", "Parece feito por designer."].map(feat => (
                  <li key={feat} className="flex items-center gap-2 text-sm font-medium" style={{ color: "#F5F0E4" }}>
                    <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                      style={{ backgroundColor: "rgba(90,224,130,0.15)", color: "#5AE082" }}>✓</span>
                    {feat}
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link href={ctaHref}
                  className="h-14 px-8 inline-flex items-center justify-center rounded-2xl text-base font-bold transition-opacity hover:opacity-90 shadow-lg"
                  style={{ backgroundColor: "#5AE082", color: "#1B2E22" }}>
                  {ctaLabel} →
                </Link>
                <a href="#como-funciona"
                  className="h-14 px-8 inline-flex items-center justify-center rounded-2xl text-base font-semibold transition-colors border"
                  style={{ borderColor: "rgba(157,201,172,0.4)", color: "#9DC9AC" }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = "#9DC9AC"; e.currentTarget.style.color = "#F5F0E4"; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = "rgba(157,201,172,0.4)"; e.currentTarget.style.color = "#9DC9AC"; }}>
                  Ver como funciona
                </a>
              </div>
            </div>

            {/* Right — resume preview */}
            <div className="mt-14 lg:mt-0 flex-1 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[360px]">
                {/* Stacked shadow pages */}
                <div className="absolute -bottom-3 -right-3 w-full h-full rounded-2xl" style={{ backgroundColor: "rgba(90,224,130,0.08)" }} />
                <div className="absolute -bottom-1.5 -right-1.5 w-full h-full rounded-2xl" style={{ backgroundColor: "rgba(90,224,130,0.15)" }} />

                {/* Document */}
                <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden text-[#1a1a1a] select-none">

                  {/* CV header */}
                  <div className="px-5 py-4" style={{ backgroundColor: "#1B2E22" }}>
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                        style={{ backgroundColor: "rgba(90,224,130,0.2)", color: "#5AE082", fontFamily: "var(--font-dm-serif)" }}>
                        MO
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold leading-tight" style={{ color: "#F5F0E4" }}>Maria Oliveira</div>
                        <div className="text-[11px] mt-0.5" style={{ color: "#9DC9AC" }}>Analista de Marketing Digital</div>
                        <div className="flex flex-wrap gap-x-3 mt-1 text-[10px]" style={{ color: "rgba(157,201,172,0.8)" }}>
                          <span>✉ maria@email.com</span>
                          <span>📍 Cuiabá, MT</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CV body */}
                  <div className="px-5 py-4 space-y-3.5">
                    <div>
                      <div className="text-[9px] font-bold uppercase tracking-[0.12em] border-b pb-0.5 mb-1.5"
                        style={{ color: "#1A6B3A", borderColor: "rgba(26,107,58,0.2)" }}>
                        Experiência Profissional
                      </div>
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between items-baseline">
                            <span className="text-[10px] font-semibold text-[#1a1a1a]">Analista de Marketing</span>
                            <span className="text-[9px] text-gray-400 shrink-0 ml-2">2022 – atual</span>
                          </div>
                          <div className="text-[9px] mb-1" style={{ color: "#1A6B3A" }}>Empresa ABC · Cuiabá, MT</div>
                          <ul className="space-y-0.5 text-[9px] text-gray-600">
                            <li className="flex gap-1.5"><span className="shrink-0 mt-px" style={{ color: "#5AE082" }}>▸</span>Gestão de campanhas no Google Ads e Meta Ads</li>
                            <li className="flex gap-1.5"><span className="shrink-0 mt-px" style={{ color: "#5AE082" }}>▸</span>Crescimento de 40% no engajamento em 6 meses</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-[9px] font-bold uppercase tracking-[0.12em] border-b pb-0.5 mb-1.5"
                        style={{ color: "#1A6B3A", borderColor: "rgba(26,107,58,0.2)" }}>
                        Formação Acadêmica
                      </div>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-[10px] font-semibold text-[#1a1a1a]">Bacharelado em Administração</div>
                          <div className="text-[9px] text-gray-500">UFMT</div>
                        </div>
                        <span className="text-[9px] text-gray-400 ml-2">2021</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-[9px] font-bold uppercase tracking-[0.12em] border-b pb-0.5 mb-1.5"
                        style={{ color: "#1A6B3A", borderColor: "rgba(26,107,58,0.2)" }}>
                        Habilidades
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {RESUME_SKILLS.map(s => (
                          <span key={s} className="text-[9px] px-1.5 py-0.5 rounded font-medium"
                            style={{ backgroundColor: "rgba(26,107,58,0.08)", color: "#1A6B3A" }}>
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Download badge */}
                  <div className="mx-4 mb-4 rounded-xl px-3 py-2 flex items-center justify-between"
                    style={{ backgroundColor: "rgba(90,224,130,0.1)", border: "1px solid rgba(90,224,130,0.25)" }}>
                    <span className="text-[9px] text-gray-500 font-medium">curriculo-maria-oliveira.pdf</span>
                    <span className="text-[9px] font-bold flex items-center gap-1" style={{ color: "#1A6B3A" }}>
                      <span style={{ color: "#5AE082" }}>✓</span> Pronto para baixar
                    </span>
                  </div>
                </div>

                {/* Float badge */}
                <div className="absolute -top-3 -right-3 text-[10px] font-bold px-3 py-1 rounded-full shadow-md"
                  style={{ backgroundColor: "#5AE082", color: "#1B2E22", transform: "rotate(3deg)" }}>
                  Modelo real
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── COMO FUNCIONA ── */}
      <section id="como-funciona" style={{ backgroundColor: "#F5F0E4", paddingTop: "80px", paddingBottom: "96px" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-16">
            <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#1A6B3A", letterSpacing: "0.1em" }}>
              Como funciona
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: "#2A2A2A" }}>
              Do zero ao PDF em{" "}
              <span className="italic" style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", fontWeight: 400 }}>
                menos de 10 minutos.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(s => (
              <div key={s.num} className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1px solid rgba(26,107,58,0.1)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold mb-4"
                  style={{ backgroundColor: "rgba(90,224,130,0.15)", color: "#1A6B3A" }}>
                  {s.num}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "#1A6B3A", letterSpacing: "0.1em" }}>
                  {s.label}
                </div>
                <h3 className="text-base font-bold mb-2" style={{ color: "#2A2A2A" }}>{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#5A6B60" }}>{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href={ctaHref}
              className="h-14 px-10 inline-flex items-center justify-center rounded-2xl text-base font-bold transition-opacity hover:opacity-90 shadow-md"
              style={{ backgroundColor: "#1B2E22", color: "#5AE082" }}>
              Começar agora →
            </Link>
          </div>
        </div>
      </section>

      {/* ── PARA QUEM É ── */}
      <section id="para-quem" style={{ backgroundColor: "#1B2E22", paddingTop: "80px", paddingBottom: "96px" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-16">
            <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#5AE082", letterSpacing: "0.1em" }}>
              Para quem é
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: "#F5F0E4" }}>
              Você tem experiência.{" "}
              <span className="italic" style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", fontWeight: 400, color: "#9DC9AC" }}>
                A gente ajuda a mostrar isso.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {AUDIENCES.map((a, i) => (
              <div key={a.title} className="rounded-2xl p-6" style={{ backgroundColor: "#243B2C", border: "1px solid #2D4A35" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold mb-5"
                  style={{ backgroundColor: "rgba(90,224,130,0.12)", color: "#5AE082" }}>
                  {["🎓","🔄","📈"][i]}
                </div>
                <h3 className="text-lg font-bold mb-3" style={{ color: "#F5F0E4" }}>{a.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#9DC9AC" }}>{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GRATUIDADE ── */}
      <section style={{ backgroundColor: "#F5F0E4", paddingTop: "72px", paddingBottom: "72px" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#1A6B3A", letterSpacing: "0.1em" }}>
            Por que gratuito?
          </div>
          <p className="text-lg sm:text-xl leading-relaxed mb-6" style={{ color: "#2A2A2A" }}>
            Milhões de brasileiros perdem vagas porque não sabem fazer um currículo profissional.
            Quem mora no interior, que nunca teve acesso a um designer ou a uma ferramenta paga, fica de fora.
          </p>
          <p className="text-base font-bold" style={{ color: "#1A6B3A" }}>
            O Aqui Tem Talento existe para mudar isso.
          </p>
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section style={{ backgroundColor: "#5AE082", paddingTop: "80px", paddingBottom: "80px" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl mb-6 leading-tight"
            style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", fontWeight: 400, color: "#1B2E22" }}>
            <em>Seu currículo profissional</em><br />em minutos.
          </h2>
          <p className="text-base sm:text-lg mb-10 max-w-md mx-auto" style={{ color: "#1A6B3A" }}>
            Sem custo. Sem surpresa. Sem marca d&apos;água.
          </p>
          <Link href={ctaHref}
            className="h-14 px-10 inline-flex items-center justify-center rounded-2xl text-base font-bold transition-colors shadow-lg hover:opacity-90"
            style={{ backgroundColor: "#1B2E22", color: "#5AE082" }}>
            Criar meu currículo →
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ backgroundColor: "#111B16", paddingTop: "48px", paddingBottom: "40px" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">

            {/* Brand */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo_aquitemtalento.jpg" alt="" className="h-8 w-8 rounded-lg object-cover" />
              <span className="text-base font-bold" style={{ color: "#F5F0E4" }}>Aqui Tem</span>
              <span className="text-base font-bold" style={{ color: "#5AE082" }}>Talento</span>
            </Link>

            {/* Links */}
            <div className="flex flex-wrap gap-6">
              {[
                { label: "Termos de uso", href: "/termos" },
                { label: "Privacidade", href: "/privacidade" },
                { label: "Contato", href: "/contato" },
              ].map(l => (
                <Link key={l.href} href={l.href}
                  className="text-sm transition-colors"
                  style={{ color: "#9DC9AC" }}
                  onMouseOver={e => (e.currentTarget.style.color = "#F5F0E4")}
                  onMouseOut={e => (e.currentTarget.style.color = "#9DC9AC")}>
                  {l.label}
                </Link>
              ))}
            </div>

            {/* Copyright */}
            <p className="text-sm" style={{ color: "#4A6B52" }}>
              © {new Date().getFullYear()} Aqui Tem Talento
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
