"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signup } from "@/app/actions/auth";
import type { AuthState } from "@/app/lib/definitions";
import PasswordInput from "@/app/components/PasswordInput";
import ThemeToggle from "@/app/components/ThemeToggle";

export default function CadastroPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signup, null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const form = e.currentTarget;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;
    const confirm = (form.elements.namedItem("confirmPassword") as HTMLInputElement).value;
    if (password !== confirm) {
      e.preventDefault();
      setConfirmError("As senhas não coincidem.");
    } else {
      setConfirmError(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F5F0E4] to-[#EDE8D9] dark:from-[#1B2E22] dark:to-[#111B16] flex items-center justify-center px-4 relative">

      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-1 mb-6">
            <span className="text-2xl font-bold font-display text-[#2A2A2A] dark:text-[#F5F0E4]">Aqui Tem</span>
            <span className="text-2xl font-bold font-display text-[#1A6B3A] dark:text-[#5AE082]"> Talento</span>
          </Link>
          <h1 className="text-2xl font-bold font-display text-[#2A2A2A] dark:text-[#F5F0E4]">
            Criar conta grátis
          </h1>
          <p className="mt-2 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">
            Já tem conta?{" "}
            <Link href="/login" className="text-[#1A6B3A] dark:text-[#5AE082] font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>

        <div className="bg-white dark:bg-[#243B2C] rounded-2xl shadow-md border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.12)] p-8">
          <form action={action} onSubmit={handleSubmit} className="space-y-5">

            {state?.message && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
                {state.message}
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#2A2A2A] dark:text-[#9DC9AC] mb-1.5">
                Nome completo
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Maria Oliveira"
                className="w-full h-11 px-4 rounded-xl border border-[rgba(27,46,34,0.2)] dark:border-[rgba(157,201,172,0.2)] bg-white dark:bg-[#1B2E22] text-[#2A2A2A] dark:text-[#F5F0E4] placeholder:text-[#8A9B90] dark:placeholder:text-[#6B8F73] focus:outline-none focus:ring-2 focus:ring-[#1A6B3A] dark:focus:ring-[#5AE082] focus:border-transparent transition"
              />
              {state?.errors?.name && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{state.errors.name[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#2A2A2A] dark:text-[#9DC9AC] mb-1.5">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="seu@email.com"
                className="w-full h-11 px-4 rounded-xl border border-[rgba(27,46,34,0.2)] dark:border-[rgba(157,201,172,0.2)] bg-white dark:bg-[#1B2E22] text-[#2A2A2A] dark:text-[#F5F0E4] placeholder:text-[#8A9B90] dark:placeholder:text-[#6B8F73] focus:outline-none focus:ring-2 focus:ring-[#1A6B3A] dark:focus:ring-[#5AE082] focus:border-transparent transition"
              />
              {state?.errors?.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{state.errors.email[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#2A2A2A] dark:text-[#9DC9AC] mb-1.5">
                Senha
              </label>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                placeholder="Mínimo 6 caracteres"
                required
              />
              {state?.errors?.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{state.errors.password[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#2A2A2A] dark:text-[#9DC9AC] mb-1.5">
                Confirmar senha
              </label>
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Repita a senha"
                required
              />
              {confirmError && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{confirmError}</p>
              )}
            </div>

            <div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  required
                  className="mt-0.5 w-4 h-4 rounded border-[rgba(27,46,34,0.3)] dark:border-[rgba(157,201,172,0.3)] text-[#1A6B3A] dark:text-[#5AE082] focus:ring-[#1A6B3A] dark:focus:ring-[#5AE082] shrink-0"
                />
                <span className="text-sm text-[#5A6B60] dark:text-[#9DC9AC] leading-snug">
                  Li e concordo com os{" "}
                  <Link href="/termos" target="_blank" className="text-[#1A6B3A] dark:text-[#5AE082] font-medium hover:underline">
                    Termos de Uso e Política de Dados
                  </Link>
                  , incluindo o uso e compartilhamento dos meus dados com parceiros e o recebimento de comunicações publicitárias na conta gratuita.
                </span>
              </label>
              {state?.errors?.acceptTerms && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{state.errors.acceptTerms[0]}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full h-11 flex items-center justify-center bg-[#1A6B3A] hover:bg-[#155930] dark:bg-[#5AE082] dark:hover:bg-[#4ACC72] dark:text-[#1B2E22] disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-md"
            >
              {pending ? "Criando conta…" : "Criar conta grátis"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-[#8A9B90] dark:text-[#6B8F73]">
          <Link href="/" className="hover:text-[#2A2A2A] dark:hover:text-[#F5F0E4] transition-colors">← Voltar ao início</Link>
        </p>
      </div>
    </div>
  );
}
