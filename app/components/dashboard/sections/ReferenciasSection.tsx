"use client";

import { useActionState, useState, useEffect } from "react";
import { saveReferencia, deleteReferencia } from "@/app/actions/perfil";

type Referencia = {
  referencia_id: string;
  nome: string;
  cargo: string | null;
  empresa: string | null;
  telefone: string | null;
  email: string | null;
};

const inputCls = "w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm";
const labelCls = "block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1.5";

function RefForm({ editing, onCancel }: { editing: Referencia | null; onCancel: () => void }) {
  const [state, action, pending] = useActionState(saveReferencia, null);

  useEffect(() => {
    if (state?.success) onCancel();
  }, [state?.success]);

  return (
    <form action={action} className="space-y-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
      {editing && <input type="hidden" name="referencia_id" value={editing.referencia_id} />}
      {state?.message && <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className={labelCls}>Nome *</label>
          <input name="nome" required defaultValue={editing?.nome ?? ""} className={inputCls} />
          {state?.errors?.nome && <p className="mt-1 text-xs text-red-600">{state.errors.nome[0]}</p>}
        </div>
        <div>
          <label className={labelCls}>Cargo</label>
          <input name="cargo" defaultValue={editing?.cargo ?? ""} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Empresa</label>
          <input name="empresa" defaultValue={editing?.empresa ?? ""} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Telefone</label>
          <input name="telefone" type="tel" defaultValue={editing?.telefone ?? ""} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Email</label>
          <input name="email" type="email" defaultValue={editing?.email ?? ""} className={inputCls} />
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

export default function ReferenciasSection({ referencias }: { referencias: Referencia[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Referencia | null>(null);

  function openAdd() { setEditing(null); setShowForm(true); }
  function openEdit(r: Referencia) { setEditing(r); setShowForm(true); }
  function close() { setShowForm(false); setEditing(null); }

  return (
    <div className="pt-2 space-y-3">
      {referencias.length === 0 && !showForm && (
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Nenhuma referência cadastrada.</p>
      )}

      {referencias.map((r) => (
        <div key={r.referencia_id} className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl p-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-medium text-sm text-[#111827] dark:text-white">{r.nome}</p>
            {(r.cargo || r.empresa) && (
              <p className="text-sm text-[#6B7280] dark:text-gray-400">
                {[r.cargo, r.empresa].filter(Boolean).join(" · ")}
              </p>
            )}
            {(r.telefone || r.email) && (
              <p className="text-xs text-[#6B7280] dark:text-gray-500 mt-0.5">
                {[r.telefone, r.email].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            <button type="button" onClick={() => openEdit(r)} className="h-8 px-3 text-xs text-[#2563EB] border border-[#2563EB] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors">
              Editar
            </button>
            <form action={deleteReferencia.bind(null, r.referencia_id)}>
              <button type="submit" className="h-8 px-3 text-xs text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                Excluir
              </button>
            </form>
          </div>
        </div>
      ))}

      {showForm ? (
        <RefForm editing={editing} onCancel={close} />
      ) : (
        <button type="button" onClick={openAdd} className="flex items-center gap-2 h-10 px-4 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Adicionar referência
        </button>
      )}
    </div>
  );
}
