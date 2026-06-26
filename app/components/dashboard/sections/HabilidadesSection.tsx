"use client";

import { useActionState, useEffect, useRef, useMemo } from "react";
import { saveHabilidade, deleteHabilidade } from "@/app/actions/perfil";

type Habilidade = { habilidade_id: string; nome: string; categoria: string | null };

const inputCls = "w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm";

export default function HabilidadesSection({
  habilidades,
  categorias,
}: {
  habilidades: Habilidade[];
  categorias: string[];
}) {
  const [state, action, pending] = useActionState(saveHabilidade, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state?.success]);

  const sorted = useMemo(() => [...categorias].sort((a, b) => a.localeCompare(b, "pt-BR")), [categorias]);

  const grouped: Record<string, Habilidade[]> = {};
  for (const h of habilidades) {
    const cat = h.categoria ?? "Outras";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(h);
  }
  const groupKeys = Object.keys(grouped).sort((a, b) => a.localeCompare(b, "pt-BR"));

  return (
    <div className="pt-2 space-y-4">
      {habilidades.length === 0 && (
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Nenhuma habilidade cadastrada.</p>
      )}

      {groupKeys.map((cat) => (
        <div key={cat}>
          <p className="text-xs font-semibold text-[#6B7280] dark:text-gray-400 uppercase tracking-wide mb-2">{cat}</p>
          <div className="flex flex-wrap gap-2">
            {grouped[cat].map((h) => (
              <div
                key={h.habilidade_id}
                className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full text-sm font-medium bg-[#EFF6FF] dark:bg-blue-900/30 text-[#2563EB] dark:text-blue-300"
              >
                <span>{h.nome}</span>
                <form action={deleteHabilidade.bind(null, h.habilidade_id)} className="flex">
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
        </div>
      ))}

      <form ref={formRef} action={action} className="space-y-3">
        {state?.message && <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>}

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            name="nome"
            type="text"
            placeholder="Nome da habilidade (ex: React)"
            required
            className={inputCls}
          />

          <select name="categoria" className={`${inputCls} sm:w-64 shrink-0`}>
            <option value="">Sem categoria</option>
            {sorted.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <button
            type="submit"
            disabled={pending}
            className="h-11 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {pending ? "…" : "Adicionar"}
          </button>
        </div>
      </form>
    </div>
  );
}
