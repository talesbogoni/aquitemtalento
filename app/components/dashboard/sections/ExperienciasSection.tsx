"use client";

import { useActionState, useState, useEffect } from "react";
import { saveExperiencia, deleteExperiencia } from "@/app/actions/perfil";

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

const inputCls = "w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm";
const labelCls = "block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1.5";

function toMonthValue(dateStr: string): string {
  return dateStr.toString().split("T")[0].substring(0, 7);
}

function formatMonth(dateStr: string): string {
  const [year, month] = dateStr.toString().split("T")[0].split("-");
  return `${month}/${year}`;
}

function formatPeriodo(exp: Experiencia) {
  const ini = formatMonth(exp.inicio);
  const fim = exp.atual ? "atual" : exp.fim ? formatMonth(exp.fim) : "";
  return `${ini}${fim ? ` – ${fim}` : ""}`;
}

function ExpForm({
  editing,
  onCancel,
}: {
  editing: Experiencia | null;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(saveExperiencia, null);
  const [atual, setAtual] = useState(editing?.atual ?? false);

  useEffect(() => {
    if (state?.success) onCancel();
  }, [state?.success]);

  return (
    <form action={action} className="space-y-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
      {editing && (
        <input type="hidden" name="experiencia_id" value={editing.experiencia_id} />
      )}
      {state?.message && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Empresa *</label>
          <input name="empresa" required defaultValue={editing?.empresa ?? ""} className={inputCls} />
          {state?.errors?.empresa && <p className="mt-1 text-xs text-red-600">{state.errors.empresa[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Cargo *</label>
          <input name="cargo" required defaultValue={editing?.cargo ?? ""} className={inputCls} />
          {state?.errors?.cargo && <p className="mt-1 text-xs text-red-600">{state.errors.cargo[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Telefone da empresa (opcional)</label>
          <input
            name="telefone_empresa"
            type="tel"
            defaultValue={editing?.telefone_empresa ?? ""}
            placeholder="(11) 3000-0000"
            className={inputCls}
          />
        </div>
        <div />
        <div>
          <label className={labelCls}>Mês de início *</label>
          <input
            name="inicio"
            type="month"
            required
            defaultValue={editing?.inicio ? toMonthValue(editing.inicio) : ""}
            className={inputCls}
          />
          {state?.errors?.inicio && <p className="mt-1 text-xs text-red-600">{state.errors.inicio[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Mês de término</label>
          <input
            name="fim"
            type="month"
            disabled={atual}
            defaultValue={editing?.fim ? toMonthValue(editing.fim) : ""}
            className={`${inputCls} disabled:opacity-40`}
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-2">
          <input
            id="exp-atual"
            name="atual"
            type="checkbox"
            defaultChecked={editing?.atual ?? false}
            onChange={(e) => setAtual(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-[#2563EB] focus:ring-[#2563EB]"
          />
          <label htmlFor="exp-atual" className="text-sm text-[#374151] dark:text-gray-300">
            Emprego atual
          </label>
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Descrição</label>
          <textarea
            name="descricao"
            rows={3}
            defaultValue={editing?.descricao ?? ""}
            placeholder="Descreva suas responsabilidades e conquistas…"
            className={`${inputCls} h-auto py-3 resize-none`}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50">
          {pending ? "Salvando…" : editing ? "Atualizar" : "Adicionar"}
        </button>
        <button type="button" onClick={onCancel} className="h-10 px-4 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default function ExperienciasSection({ experiencias }: { experiencias: Experiencia[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Experiencia | null>(null);

  function openAdd() { setEditing(null); setShowForm(true); }
  function openEdit(exp: Experiencia) { setEditing(exp); setShowForm(true); }
  function close() { setShowForm(false); setEditing(null); }

  return (
    <div className="pt-2 space-y-3">
      {experiencias.length === 0 && !showForm && (
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Nenhuma experiência cadastrada.</p>
      )}

      {experiencias.map((exp) => (
        <div key={exp.experiencia_id} className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl p-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-medium text-sm text-[#111827] dark:text-white truncate">{exp.cargo}</p>
            <p className="text-sm text-[#6B7280] dark:text-gray-400">{exp.empresa}</p>
            <p className="text-xs text-[#6B7280] dark:text-gray-500 mt-0.5">{formatPeriodo(exp)}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openEdit(exp)}
              className="h-8 px-3 text-xs text-[#2563EB] border border-[#2563EB] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors"
            >
              Editar
            </button>
            <form action={deleteExperiencia.bind(null, exp.experiencia_id)}>
              <button type="submit" className="h-8 px-3 text-xs text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                Excluir
              </button>
            </form>
          </div>
        </div>
      ))}

      {showForm ? (
        <ExpForm editing={editing} onCancel={close} />
      ) : (
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-2 h-10 px-4 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Adicionar experiência
        </button>
      )}
    </div>
  );
}
