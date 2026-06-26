"use client";

import { useActionState, useState, useEffect } from "react";
import Link from "next/link";
import { saveCurriculo, deleteCurriculo } from "@/app/actions/perfil";

type Vaga = {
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

const inputCls = "w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm";
const labelCls = "block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1.5";

const REGIMES = ["CLT", "PJ", "Freelance", "Estágio", "Outro"];
const MODALIDADES = ["Presencial", "Remoto", "Híbrido"];

function formatPretensao(v: Vaga) {
  if (!v.pretensao_min) return null;
  return v.pretensao_min.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function VagaForm({ editing, onCancel }: { editing: Vaga | null; onCancel: () => void }) {
  const [state, action, pending] = useActionState(saveCurriculo, null);

  useEffect(() => {
    if (state?.success) onCancel();
  }, [state?.success]);

  return (
    <form action={action} className="space-y-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
      {editing && <input type="hidden" name="curriculo_id" value={editing.curriculo_id} />}
      {state?.message && <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label className={labelCls}>Nome da vaga *</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">Apelido interno para você identificar esta candidatura — não aparece no currículo impresso.</p>
          <input
            name="titulo_interno"
            required
            defaultValue={editing?.titulo_interno ?? ""}
            placeholder="Ex: Vaga Dev Frontend — Empresa X"
            className={inputCls}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Cargo objetivo</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">Cargo que você está buscando nesta oportunidade. Aparece no topo do currículo.</p>
          <input
            name="cargo_objetivo"
            defaultValue={editing?.cargo_objetivo ?? ""}
            placeholder="Ex: Desenvolvedor Front-end Sênior"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Empresa</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">Nome da empresa para a qual você vai enviar este currículo.</p>
          <input
            name="empresa_nome"
            defaultValue={editing?.empresa_nome ?? ""}
            placeholder="Ex: Google Brasil"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>E-mail para envio</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">E-mail do RH ou recrutador da empresa — para onde o currículo será enviado.</p>
          <input
            name="email_envio"
            type="email"
            defaultValue={editing?.email_envio ?? ""}
            placeholder="rh@empresa.com"
            className={inputCls}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Resumo profissional</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">Escreva 2–4 frases destacando suas principais habilidades e o que você oferece para esta vaga específica.</p>
          <textarea
            name="resumo_profissional"
            rows={6}
            defaultValue={editing?.resumo_profissional ?? ""}
            placeholder="Ex: Profissional com 5 anos de experiência em desenvolvimento web, especializado em React e Node.js. Busco oportunidade para…"
            className={`${inputCls} h-auto py-3 resize-y`}
          />
        </div>
        <div>
          <label className={labelCls}>Pretensão salarial (R$)</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">Salário mensal desejado em Reais, apenas o número.</p>
          <input
            name="pretensao_min"
            type="number"
            min={0}
            step={100}
            placeholder="5000"
            defaultValue={editing?.pretensao_min ?? ""}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Regime de contratação</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">CLT = carteira assinada · PJ = pessoa jurídica · Estágio = estudante</p>
          <select name="regime" defaultValue={editing?.regime ?? ""} className={inputCls}>
            <option value="">Selecione</option>
            {REGIMES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Modalidade de trabalho</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">Presencial = no escritório · Remoto = de casa · Híbrido = os dois</p>
          <select name="modalidade" defaultValue={editing?.modalidade ?? ""} className={inputCls}>
            <option value="">Selecione</option>
            {MODALIDADES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50">
          {pending ? "Salvando…" : editing ? "Atualizar" : "Criar vaga"}
        </button>
        <button type="button" onClick={onCancel} className="h-10 px-4 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default function CurriculosSection({ curriculos }: { curriculos: Vaga[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Vaga | null>(null);

  function openAdd() { setEditing(null); setShowForm(true); }
  function openEdit(v: Vaga) { setEditing(v); setShowForm(true); }
  function close() { setShowForm(false); setEditing(null); }

  return (
    <div className="pt-2 space-y-3">
      {curriculos.length === 0 && !showForm && (
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Nenhuma vaga criada ainda.</p>
      )}

      {curriculos.map((v) => {
        const pretensao = formatPretensao(v);
        return (
          <div key={v.curriculo_id} className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-sm text-[#111827] dark:text-white truncate">{v.titulo_interno}</p>
                {v.empresa_nome && (
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 truncate">{v.empresa_nome}</p>
                )}
                {v.cargo_objetivo && (
                  <p className="text-xs text-[#6B7280] dark:text-gray-500 truncate">{v.cargo_objetivo}</p>
                )}
                <div className="flex flex-wrap gap-x-3 mt-1">
                  {pretensao && <p className="text-xs text-[#6B7280] dark:text-gray-500">{pretensao}</p>}
                  {v.regime && <p className="text-xs text-[#6B7280] dark:text-gray-500">{v.regime}</p>}
                  {v.modalidade && <p className="text-xs text-[#6B7280] dark:text-gray-500">{v.modalidade}</p>}
                  {v.email_envio && (
                    <p className="text-xs text-[#6B7280] dark:text-gray-500 truncate">{v.email_envio}</p>
                  )}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <Link
                  href={`/curriculo/${v.curriculo_id}/pdf`}
                  className="h-8 px-3 text-xs text-white bg-[#10B981] hover:bg-[#059669] rounded-lg flex items-center transition-colors"
                >
                  Gerar PDF
                </Link>
                <button type="button" onClick={() => openEdit(v)} className="h-8 px-3 text-xs text-[#2563EB] border border-[#2563EB] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors">
                  Editar
                </button>
                <form action={deleteCurriculo.bind(null, v.curriculo_id)}>
                  <button type="submit" className="h-8 px-3 text-xs text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    Excluir
                  </button>
                </form>
              </div>
            </div>
          </div>
        );
      })}

      {showForm ? (
        <VagaForm editing={editing} onCancel={close} />
      ) : (
        <button type="button" onClick={openAdd} className="flex items-center gap-2 h-10 px-4 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Criar vaga
        </button>
      )}
    </div>
  );
}
