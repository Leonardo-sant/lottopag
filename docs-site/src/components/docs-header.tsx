"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Search, SlidersHorizontal, X } from "lucide-react";
import { useDocsStore } from "./docs-store";
import { useEffect, useId, useRef, useState } from "react";
import { docsMeta } from "@docs/content/nav";
import { BrandMark } from "./brand-mark";
import { SearchDialog } from "./search-dialog";
import { Sidebar } from "./sidebar";

export function DocsHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  // O menu móvel vale só para a rota em que foi aberto: navegar fecha o menu.
  const [menuOn, setMenuOn] = useState<string | null>(null);
  const menuOpen = menuOn === pathname;
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { values, setValuesOpen } = useDocsStore();
  const filled = Object.entries(values).filter(([name, value]) => name !== "BASE_URL" && value?.trim()).length;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "/" && !(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOn(null);
        toggleRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <header className="surface-dark sticky top-0 z-50 bg-coal-900">
      <div className="flex h-[var(--header-h)] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3 rounded-sm" aria-label="Documentação da API Lottopag — início">
          <BrandMark height={24} />
          <span aria-hidden className="h-5 w-px bg-white/20" />
          <span className="text-[0.9375rem] font-medium text-white">Docs</span>
        </Link>
        <Link
          href="/versoes/"
          data-plain
          className="tabular -ml-1 hidden shrink-0 rounded-full px-2 py-0.5 text-[0.75rem] font-semibold text-coal-950 bg-brand hover:bg-brand-soft sm:inline-flex"
          aria-label={`Versão ${docsMeta.version} da documentação — ver histórico de versões`}
        >
          v{docsMeta.version}
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="ml-auto flex h-9 items-center gap-2.5 whitespace-nowrap rounded-lg bg-white/[0.07] px-3 text-[0.875rem] text-mist ring-1 ring-inset ring-white/12 transition-colors hover:bg-white/[0.11] hover:text-white md:ml-2 md:w-[260px] lg:ml-8 lg:w-[300px]"
        >
          <Search aria-hidden className="size-4" strokeWidth={2} />
          <span className="max-md:sr-only">Buscar na documentação</span>
          <kbd className="ml-auto hidden rounded border border-white/15 px-1.5 font-sans text-[0.6875rem] text-mist md:inline">Ctrl K</kbd>
        </button>

        <button
          type="button"
          onClick={() => setValuesOpen(true)}
          className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 text-[0.875rem] text-mist ring-1 ring-inset ring-white/12 transition-colors hover:bg-white/[0.07] hover:text-white md:ml-auto"
        >
          <SlidersHorizontal aria-hidden className="size-4" strokeWidth={2} />
          <span className="max-md:sr-only">Seus valores</span>
          {filled > 0 && (
            <span className="tabular inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[0.6875rem] font-semibold text-coal-950">
              {filled}
            </span>
          )}
        </button>

        <a
          href={docsMeta.siteUrl}
          className="hidden items-center gap-1 text-[0.875rem] text-mist transition-colors hover:text-white lg:inline-flex"
        >
          lottopag.com
          <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={2} />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg text-white ring-1 ring-inset ring-white/20 hover:bg-white/5 lg:hidden"
          aria-expanded={menuOpen}
          aria-controls={panelId}
          aria-label={menuOpen ? "Fechar navegação" : "Abrir navegação"}
          onClick={() => setMenuOn(menuOpen ? null : pathname)}
        >
          {menuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </button>
      </div>
      <div aria-hidden className="h-[2px] bg-brand" />

      <div
        id={panelId}
        hidden={!menuOpen}
        className="fixed inset-x-0 top-[calc(var(--header-h)+2px)] bottom-0 overflow-y-auto bg-paper lg:hidden"
      >
        <Sidebar onNavigate={() => setMenuOn(null)} />
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
