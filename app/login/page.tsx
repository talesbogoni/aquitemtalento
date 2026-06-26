"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login } from "@/app/actions/auth";
import type { AuthState } from "@/app/lib/definitions";
import PasswordInput from "@/app/components/PasswordInput";

export default function LoginPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-[#F0F9FF] dark:from-[#0F172A] dark:to-[#162032] flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-1 mb-6">
            <span className="text-2xl font-bold font-display text-[#2563EB]">Aqui Tem</span>
            <span className="text-2xl font-bold font-display text-[#111827] dark:text-white"> Talento</span>
          </Link>
          <h1 className="text-2xl font-bold font-display text-[#111827] dark:text-white">
            Entrar na sua conta
          </h1>
          <p className="mt-2 text-sm text-[#6B7280] dark:text-gray-400">
            Não tem conta?{" "}
            <Link href="/cadastro" className="text-[#2563EB] font-medium hover:underline">
              Criar grátis
            </Link>
          </p>
        </div>

        <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-8">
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
              <label htmlFor="email" className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1.5">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="seu@email.com"
                className="w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition"
              />
              {state?.errors?.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{state.errors.email[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1.5">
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
              className="w-full h-11 flex items-center justify-center bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-md"
            >
              {pending ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          <Link href="/" className="hover:text-gray-600 transition-colors">← Voltar ao início</Link>
        </p>
      </div>
    </div>
  );
}
