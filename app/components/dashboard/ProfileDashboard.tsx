"use client";

import { useState } from "react";
import DadosPessoaisSection from "./sections/DadosPessoaisSection";
import ExperienciasSection from "./sections/ExperienciasSection";
import FormacaoSection from "./sections/FormacaoSection";
import VoluntariosSection from "./sections/VoluntariosSection";
import IdiomasSection from "./sections/IdiomasSection";
import HabilidadesSection from "./sections/HabilidadesSection";
import CursosSection from "./sections/CursosSection";
import ReferenciasSection from "./sections/ReferenciasSection";
import CurriculosSection from "./sections/CurriculosSection";

type Pessoa = {
  pessoa_id: string;
  nome_completo: string;
  foto_url: string | null;
  telefone: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
  cidade: string | null;
  estado: string | null;
  pais: string;
  data_nascimento: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cep: string | null;
  instagram: string | null;
  whatsapp: string | null;
};

type Experiencia = {
  experiencia_id: string;
  empresa: string;
  cargo: string;
  descricao: string | null;
  inicio: string;
  fim: string | null;
  atual: boolean;
  telefone_empresa: string | null;
};

type Formacao = {
  formacao_id: string;
  instituicao: string;
  curso: string;
  nivel: string | null;
  inicio: string | null;
  fim: string | null;
  atual: boolean;
};

type Voluntario = {
  voluntario_id: string;
  organizacao: string;
  funcao: string;
  descricao: string | null;
  inicio: string;
  fim: string | null;
  atual: boolean;
};

type Idioma = { idioma_id: string; nome: string; nivel: string };
type Habilidade = { habilidade_id: string; nome: string; categoria: string | null };

type Curso = {
  curso_id: string;
  nome: string;
  instituicao: string | null;
  carga_horaria: number | null;
  data_conclusao: string | null;
};

type Referencia = {
  referencia_id: string;
  nome: string;
  cargo: string | null;
  empresa: string | null;
  telefone: string | null;
  email: string | null;
};

type Curriculo = {
  curriculo_id: string;
  titulo_interno: string;
  cargo_objetivo: string | null;
  resumo_profissional: string | null;
  pretensao_min: number | null;
  regime: string | null;
  modalidade: string | null;
  empresa_nome: string | null;
  email_envio: string | null;
};

type Props = {
  pessoa: Pessoa;
  experiencias: Experiencia[];
  formacoes: Formacao[];
  voluntarios: Voluntario[];
  idiomas: Idioma[];
  habilidades: Habilidade[];
  cursos: Curso[];
  referencias: Referencia[];
  curriculos: Curriculo[];
  categorias: string[];
};

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-5 h-5 text-gray-400 transition-transform duration-200 shrink-0 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

type SectionConfig = {
  id: string;
  title: string;
  count: number;
  filled: boolean;
  icon: React.ReactNode;
  content: React.ReactNode;
};

export default function ProfileDashboard({
  pessoa,
  experiencias,
  formacoes,
  voluntarios,
  idiomas,
  habilidades,
  cursos,
  referencias,
  curriculos,
  categorias,
}: Props) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

  function toggleSection(id: string) {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const pessoaFilled = !!pessoa.telefone && !!pessoa.cidade && !!pessoa.estado;

  const sections: SectionConfig[] = [
    {
      id: "dados",
      title: "Dados Pessoais",
      count: 0,
      filled: pessoaFilled,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      content: <DadosPessoaisSection pessoa={pessoa} />,
    },
    {
      id: "experiencia",
      title: "Experiência Profissional",
      count: experiencias.length,
      filled: experiencias.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      content: <ExperienciasSection experiencias={experiencias} />,
    },
    {
      id: "formacao",
      title: "Escolaridade",
      count: formacoes.length,
      filled: formacoes.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
      content: <FormacaoSection formacoes={formacoes} />,
    },
    {
      id: "voluntarios",
      title: "Trabalhos Voluntários",
      count: voluntarios.length,
      filled: voluntarios.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      content: <VoluntariosSection voluntarios={voluntarios} />,
    },
    {
      id: "idiomas",
      title: "Idiomas",
      count: idiomas.length,
      filled: idiomas.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
      ),
      content: <IdiomasSection idiomas={idiomas} />,
    },
    {
      id: "habilidades",
      title: "Habilidades",
      count: habilidades.length,
      filled: habilidades.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      content: <HabilidadesSection habilidades={habilidades} categorias={categorias} />,
    },
    {
      id: "cursos",
      title: "Cursos e Certificações",
      count: cursos.length,
      filled: cursos.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
        </svg>
      ),
      content: <CursosSection cursos={cursos} />,
    },
    {
      id: "referencias",
      title: "Referências Profissionais",
      count: referencias.length,
      filled: referencias.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      content: <ReferenciasSection referencias={referencias} />,
    },
    {
      id: "vagas",
      title: "Minhas Vagas",
      count: curriculos.length,
      filled: curriculos.length > 0,
      icon: (
        <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      content: <CurriculosSection curriculos={curriculos} />,
    },
  ];

  const firstName = pessoa.nome_completo.split(" ")[0];

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold font-display text-[#111827] dark:text-white">
          Olá, {firstName}
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-gray-400">
          Preencha cada seção do seu perfil para gerar seu currículo.
        </p>
      </div>

      <div className="space-y-2">
        {sections.map((section) => {
          const isOpen = openSections.has(section.id);
          return (
            <div
              key={section.id}
              className="bg-white dark:bg-[#1E293B] rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-[#243447] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                    {section.icon}
                  </div>
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="font-semibold text-[#111827] dark:text-white text-sm">
                      {section.title}
                    </span>
                    {section.count > 0 && (
                      <span className="text-xs bg-[#2563EB] text-white px-2 py-0.5 rounded-full">
                        {section.count}
                      </span>
                    )}
                    {!section.filled && (
                      <span className="text-xs text-amber-500 font-medium">Pendente</span>
                    )}
                  </div>
                </div>
                <ChevronIcon open={isOpen} />
              </button>

              {isOpen && (
                <div className="border-t border-gray-100 dark:border-gray-700 p-4">
                  {section.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
