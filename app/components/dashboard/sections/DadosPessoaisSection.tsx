"use client";

import { useActionState, useState } from "react";
import { saveDadosPessoais } from "@/app/actions/perfil";
import PhotoUpload from "@/app/components/PhotoUpload";

type Pessoa = {
  nome_completo: string;
  foto_url: string | null;
  telefone: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
  cidade: string | null;
  estado: string | null;
  data_nascimento: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cep: string | null;
  instagram: string | null;
  whatsapp: string | null;
};

const ESTADOS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

const inputCls = "w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm";
const labelCls = "block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1.5";

export default function DadosPessoaisSection({ pessoa }: { pessoa: Pessoa }) {
  const [state, action, pending] = useActionState(saveDadosPessoais, null);

  const dataNasc = (() => {
    const raw = pessoa.data_nascimento;
    if (!raw) return "";
    const s = String(raw);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const isoMatch = s.match(/^(\d{4}-\d{2}-\d{2})T/);
    if (isoMatch) return isoMatch[1];
    const d = new Date(s);
    if (isNaN(d.getTime())) return "";
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
  })();

  const [cep, setCep] = useState(pessoa.cep ?? "");
  const [logradouro, setLogradouro] = useState(pessoa.logradouro ?? "");
  const [bairro, setBairro] = useState(pessoa.bairro ?? "");
  const [cidade, setCidade] = useState(pessoa.cidade ?? "");
  const [estado, setEstado] = useState(pessoa.estado ?? "");
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);

  async function handleCepChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 8);
    setCep(raw);
    setCepError(null);
    if (raw.length === 8) {
      setCepLoading(true);
      try {
        const res = await fetch(`https://viacep.com.br/ws/${raw}/json/`);
        const data = await res.json();
        if (data.erro) {
          setCepError("CEP não encontrado.");
        } else {
          setLogradouro(data.logradouro ?? "");
          setBairro(data.bairro ?? "");
          setCidade(data.localidade ?? "");
          setEstado(data.uf ?? "");
        }
      } catch {
        setCepError("Erro ao buscar CEP.");
      } finally {
        setCepLoading(false);
      }
    }
  }

  return (
    <form action={action} className="space-y-4 pt-2">
      {state?.message && (
        <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl px-4 py-3">
          {state.message}
        </p>
      )}
      {state?.success && (
        <p className="text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded-xl px-4 py-3">
          Dados salvos com sucesso.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* Foto */}
        <div className="sm:col-span-2">
          <label className={labelCls}>Foto de perfil</label>
          <PhotoUpload initialUrl={pessoa.foto_url} />
        </div>

        {/* Nome */}
        <div className="sm:col-span-2">
          <label className={labelCls}>Nome completo *</label>
          <input
            name="nome_completo"
            type="text"
            required
            defaultValue={pessoa.nome_completo}
            className={inputCls}
          />
          {state?.errors?.nome_completo && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{state.errors.nome_completo[0]}</p>
          )}
        </div>

        {/* Telefone + Nascimento */}
        <div>
          <label className={labelCls}>Telefone</label>
          <input
            name="telefone"
            type="tel"
            defaultValue={pessoa.telefone ?? ""}
            placeholder="(11) 99999-9999"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Data de nascimento</label>
          <input
            name="data_nascimento"
            type="date"
            defaultValue={dataNasc}
            className={inputCls}
          />
        </div>

        {/* WhatsApp + Instagram */}
        <div>
          <label className={labelCls}>WhatsApp</label>
          <input
            name="whatsapp"
            type="tel"
            defaultValue={pessoa.whatsapp ?? ""}
            placeholder="(11) 99999-9999"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Instagram</label>
          <input
            name="instagram"
            type="text"
            defaultValue={pessoa.instagram ?? ""}
            placeholder="@seuinstagram"
            className={inputCls}
          />
        </div>

        {/* CEP (auto-search) */}
        <div>
          <label className={labelCls}>CEP</label>
          <div className="relative">
            <input
              name="cep"
              type="text"
              value={cep}
              onChange={handleCepChange}
              placeholder="00000-000"
              maxLength={8}
              className={inputCls}
            />
            {cepLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          {cepError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{cepError}</p>}
        </div>

        {/* Endereço */}
        <div>
          <label className={labelCls}>Endereço</label>
          <input
            name="logradouro"
            type="text"
            value={logradouro}
            onChange={(e) => setLogradouro(e.target.value)}
            placeholder="Rua, Avenida, Travessa..."
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Número</label>
          <input
            name="numero"
            type="text"
            defaultValue={pessoa.numero ?? ""}
            placeholder="123"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Complemento</label>
          <input
            name="complemento"
            type="text"
            defaultValue={pessoa.complemento ?? ""}
            placeholder="Apto 4B, Sala 2..."
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Bairro</label>
          <input
            name="bairro"
            type="text"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            placeholder="Centro"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Cidade</label>
          <input
            name="cidade"
            type="text"
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            placeholder="São Paulo"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Estado</label>
          <select
            name="estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className={inputCls}
          >
            <option value="">Selecione</option>
            {ESTADOS.map((uf) => (
              <option key={uf} value={uf}>{uf}</option>
            ))}
          </select>
        </div>

        {/* Redes sociais */}
        <div className="sm:col-span-2">
          <label className={labelCls}>LinkedIn</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">Endereço completo do seu perfil no LinkedIn. Ex: https://linkedin.com/in/seunome</p>
          <input
            name="linkedin"
            type="url"
            defaultValue={pessoa.linkedin ?? ""}
            placeholder="https://linkedin.com/in/seuperfil"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>GitHub</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">Para profissionais de tecnologia — link do seu perfil no GitHub.</p>
          <input
            name="github"
            type="url"
            defaultValue={pessoa.github ?? ""}
            placeholder="https://github.com/seuusuario"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Portfólio / Site pessoal</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">Site com seus trabalhos, projetos ou apresentação profissional.</p>
          <input
            name="portfolio"
            type="url"
            defaultValue={pessoa.portfolio ?? ""}
            placeholder="https://seusite.com"
            className={inputCls}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full sm:w-auto h-10 px-6 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
      >
        {pending ? "Salvando…" : "Salvar dados pessoais"}
      </button>
    </form>
  );
}
