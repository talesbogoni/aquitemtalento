"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import Link from "next/link";
import { logout } from "@/app/actions/auth";

interface Props {
  firstName: string;
  fotoUrl: string | null;
}

export default function DashboardMenu({ firstName, fotoUrl }: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [loggingOut, startLogout] = useTransition();

  function handleLogout() {
    setOpen(false);
    startLogout(async () => {
      await logout();
      window.location.href = "/";
    });
  }

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const linkCls =
    "flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[#374151] dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left";

  return (
    <div className="flex items-center gap-3">
      {/* Avatar + nome */}
      <div className="flex items-center gap-2.5">
        {fotoUrl ? (
          <img
            src={fotoUrl}
            alt={firstName}
            className="w-8 h-8 rounded-full object-cover border border-gray-200 dark:border-gray-600 shrink-0"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-[#EFF6FF] dark:bg-blue-900/40 flex items-center justify-center text-sm font-bold text-[#2563EB] font-display shrink-0">
            {firstName[0].toUpperCase()}
          </div>
        )}
        <span className="hidden sm:block text-sm font-medium text-[#374151] dark:text-gray-300">
          {firstName}
        </span>
      </div>

      {/* Botão sanduíche */}
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
          aria-expanded={open}
          className="w-9 h-9 flex flex-col items-center justify-center gap-[5px] rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <span className="w-5 h-0.5 bg-[#374151] dark:bg-gray-300 rounded-full block transition-all" />
          <span className="w-5 h-0.5 bg-[#374151] dark:bg-gray-300 rounded-full block transition-all" />
          <span className="w-5 h-0.5 bg-[#374151] dark:bg-gray-300 rounded-full block transition-all" />
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden z-50">
            <nav className="py-1">
              <Link href="/termos" onClick={() => setOpen(false)} className={linkCls}>
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Termos de Uso
              </Link>

<Link href="/dashboard#minhas-vagas" onClick={() => setOpen(false)} className={linkCls}>
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                Enviar
              </Link>

              <Link href="/sobre" onClick={() => setOpen(false)} className={linkCls}>
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                </svg>
                Sobre
              </Link>

              <div className="my-1 border-t border-gray-100 dark:border-gray-700" />

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className={linkCls + " text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"}
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                </svg>
                {loggingOut ? "Saindo…" : "Sair"}
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}
