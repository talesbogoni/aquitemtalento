"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login } from "@/app/actions/auth";
import type { AuthState } from "@/app/lib/definitions";
import PasswordInput from "@/app/components/PasswordInput";
import ThemeToggle from "@/app/components/ThemeToggle";

export default function LoginPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, null);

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
            Entrar na sua conta
          </h1>
          <p className="mt-2 text-sm text-[#5A6B60] dark:text-[#9DC9AC]">
            Não tem conta?{" "}
            <Link href="/cadastro" className="text-[#1A6B3A] dark:text-[#5AE082] font-medium hover:underline">
              Criar grátis
            </Link>
          </p>
        </div>

        <div className="bg-white dark:bg-[#243B2C] rounded-2xl shadow-md border border-[rgba(27,46,34,0.1)] dark:border-[rgba(157,201,172,0.12)] p-8">
          <form action={action} className="space-y-5">

            {state?.errors?.general && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
                {state.errors.general[0]}
              </div>
            )}
            {state?.message && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
                {state.message}
              </div>
            )}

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
                autoComplete="current-password"
                placeholder="••••••"
                required
              />
              {state?.errors?.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{state.errors.password[0]}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full h-11 flex items-center justify-center bg-[#1A6B3A] hover:bg-[#155930] dark:bg-[#5AE082] dark:hover:bg-[#4ACC72] dark:text-[#1B2E22] disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-md"
            >
              {pending ? "Entrando…" : "Entrar"}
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
