"use client";

import { useActionState, useState, useEffect } from "react";
import { saveFormacao, deleteFormacao } from "@/app/actions/perfil";

type Formacao = {
  formacao_id: string;
  instituicao: string;
  curso: string;
  nivel: string | null;
  inicio: string | null;
  fim: string | null;
  atual: boolean;
};

const NIVEIS = ["Ensino Médio", "Técnico", "Graduação", "Especialização", "MBA", "Mestrado", "Doutorado"];

const inputCls = "w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm";
const labelCls = "block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1.5";

function FormForm({ editing, onCancel }: { editing: Formacao | null; onCancel: () => void }) {
  const [state, action, pending] = useActionState(saveFormacao, null);
  const [atual, setAtual] = useState(editing?.atual ?? false);

  useEffect(() => {
    if (state?.success) onCancel();
  }, [state?.success]);

  return (
    <form action={action} className="space-y-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
      {editing && <input type="hidden" name="formacao_id" value={editing.formacao_id} />}
      {state?.message && <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className={labelCls}>Instituição *</label>
          <input name="instituicao" required defaultValue={editing?.instituicao ?? ""} className={inputCls} />
          {state?.errors?.instituicao && <p className="mt-1 text-xs text-red-600">{state.errors.instituicao[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Curso *</label>
          <input name="curso" required defaultValue={editing?.curso ?? ""} className={inputCls} />
          {state?.errors?.curso && <p className="mt-1 text-xs text-red-600">{state.errors.curso[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Nível</label>
          <select name="nivel" defaultValue={editing?.nivel ?? ""} className={inputCls}>
            <option value="">Selecione</option>
            {NIVEIS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Ano de início</label>
          <input
            name="inicio"
            type="number"
            min={1950}
            max={2040}
            placeholder="2020"
            defaultValue={editing?.inicio ? editing.inicio.toString().split("-")[0] : ""}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Ano de conclusão</label>
          <input
            name="fim"
            type="number"
            min={1950}
            max={2040}
            placeholder="2024"
            disabled={atual}
            defaultValue={editing?.fim ? editing.fim.toString().split("-")[0] : ""}
            className={`${inputCls} disabled:opacity-40`}
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-2">
          <input
            id="form-atual"
            name="atual"
            type="checkbox"
            defaultChecked={editing?.atual ?? false}
            onChange={(e) => setAtual(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-[#2563EB] focus:ring-[#2563EB]"
          />
          <label htmlFor="form-atual" className="text-sm text-[#374151] dark:text-gray-300">
            Ainda cursando
          </label>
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

export default function FormacaoSection({ formacoes }: { formacoes: Formacao[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Formacao | null>(null);

  function openAdd() { setEditing(null); setShowForm(true); }
  function openEdit(f: Formacao) { setEditing(f); setShowForm(true); }
  function close() { setShowForm(false); setEditing(null); }

  return (
    <div className="pt-2 space-y-3">
      {formacoes.length === 0 && !showForm && (
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Nenhuma formação cadastrada.</p>
      )}

      {formacoes.map((f) => (
        <div key={f.formacao_id} className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl p-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-medium text-sm text-[#111827] dark:text-white truncate">{f.curso}</p>
            <p className="text-sm text-[#6B7280] dark:text-gray-400">{f.instituicao}{f.nivel ? ` · ${f.nivel}` : ""}</p>
            {(f.inicio || f.atual) && (
              <p className="text-xs text-[#6B7280] dark:text-gray-500 mt-0.5">
                {f.inicio ? new Date(f.inicio).getFullYear() : ""}
                {f.atual ? " – cursando" : f.fim ? ` – ${new Date(f.fim).getFullYear()}` : ""}
              </p>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            <button type="button" onClick={() => openEdit(f)} className="h-8 px-3 text-xs text-[#2563EB] border border-[#2563EB] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors">
              Editar
            </button>
            <form action={deleteFormacao.bind(null, f.formacao_id)}>
              <button type="submit" className="h-8 px-3 text-xs text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                Excluir
              </button>
            </form>
          </div>
        </div>
      ))}

      {showForm ? (
        <FormForm editing={editing} onCancel={close} />
      ) : (
        <button type="button" onClick={openAdd} className="flex items-center gap-2 h-10 px-4 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Adicionar formação
        </button>
      )}
    </div>
  );
}
