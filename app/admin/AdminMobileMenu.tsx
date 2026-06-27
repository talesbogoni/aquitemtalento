"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { logout } from "@/app/actions/auth";

const NAV = [
  { href: "/admin", label: "Visão Geral" },
  { href: "/admin/curriculos", label: "Currículos" },
  { href: "/admin/relatorios", label: "Relatórios" },
];

export default function AdminMobileMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function outside(e: MouseEvent) {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={btnRef}
        onClick={() => setOpen(p => !p)}
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#9DC9AC] hover:text-[#F5F0E4] hover:bg-white/10 transition-colors"
      >
        {open ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {open && (
        <div
          ref={menuRef}
          className="absolute top-14 left-0 right-0 bg-[#1B2E22] border-b border-[rgba(157,201,172,0.12)] shadow-xl py-2 z-50"
        >
          {NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex items-center min-h-[44px] px-5 text-sm text-[#9DC9AC] hover:text-[#F5F0E4] hover:bg-white/10 transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 pt-2 border-t border-[rgba(157,201,172,0.12)]">
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center min-h-[44px] px-5 text-sm text-[#9DC9AC] hover:text-[#F5F0E4] transition-colors"
            >
              ← Meu painel
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="w-full text-left min-h-[44px] px-5 text-sm text-[#9DC9AC] hover:text-red-400 transition-colors"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
