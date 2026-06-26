"use client";

import { useActionState, useEffect, useRef } from "react";
import { saveIdioma, deleteIdioma } from "@/app/actions/perfil";

type Idioma = { idioma_id: string; nome: string; nivel: string };

const NIVEIS = ["Básico", "Intermediário", "Avançado", "Fluente", "Nativo"];

const inputCls = "w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm";

const NIVEL_COLORS: Record<string, string> = {
  Básico: "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300",
  Intermediário: "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  Avançado: "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300",
  Fluente: "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300",
  Nativo: "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300",
};

export default function IdiomasSection({ idiomas }: { idiomas: Idioma[] }) {
  const [state, action, pending] = useActionState(saveIdioma, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state?.success]);

  return (
    <div className="pt-2 space-y-4">
      {idiomas.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {idiomas.map((idioma) => (
            <div
              key={idioma.idioma_id}
              className={`inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full text-sm font-medium ${NIVEL_COLORS[idioma.nivel] ?? NIVEL_COLORS["Básico"]}`}
            >
              <span>{idioma.nome}</span>
              <span className="text-xs opacity-60">· {idioma.nivel}</span>
              <form action={deleteIdioma.bind(null, idioma.idioma_id)} className="flex">
                <button
                  type="submit"
                  className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                  title="Remover"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      {idiomas.length === 0 && (
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Nenhum idioma cadastrado.</p>
      )}

      <form ref={formRef} action={action} className="flex flex-col sm:flex-row gap-3">
        {state?.message && (
          <p className="text-sm text-red-600 dark:text-red-400 sm:col-span-3">{state.message}</p>
        )}
        <input
          name="nome"
          type="text"
          placeholder="Ex: Inglês"
          required
          className={inputCls}
        />
        <select name="nivel" className={inputCls}>
          {NIVEIS.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="h-11 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {pending ? "…" : "Adicionar"}
        </button>
      </form>
    </div>
  );
}
