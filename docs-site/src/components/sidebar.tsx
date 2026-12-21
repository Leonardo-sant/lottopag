"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { docsMeta, navGroups } from "@docs/content/nav";
import { MethodTag } from "./method-tag";

function normalize(path: string) {
  return path.endsWith("/") ? path : `${path}/`;
}

/** Navegação principal: grupos de páginas; na página atual, as rotas dela. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = normalize(usePathname() || "/");

  return (
    <nav aria-label="Documentação" className="px-5 pt-8 pb-10">
      {navGroups.map((group) => (
        <div key={group.label} className="mb-8">
          <h2 className="px-2 text-[0.8125rem] font-semibold text-ink">{group.label}</h2>
          <ul className="mt-2 space-y-0.5">
            {group.pages.map((page) => {
              const current = pathname === page.href;
              return (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    onClick={onNavigate}
                    aria-current={current ? "page" : undefined}
                    className={`relative flex items-center rounded-md px-2 py-1.5 text-[0.9375rem] transition-colors duration-200 ${
                      current ? "bg-white font-semibold text-ink ring-1 ring-rule" : "text-ink-muted hover:bg-paper-2 hover:text-ink"
                    }`}
                  >
                    {current && <span aria-hidden className="mr-2 size-1.5 shrink-0 rounded-full bg-brand" />}
                    {page.title}
                  </Link>
                  {current && page.endpoints && (
                    <ul className="mt-1 mb-2 ml-2 space-y-0.5 border-l border-rule pl-2">
                      {page.endpoints.map((endpoint) => (
                        <li key={endpoint.anchor}>
                          <a
                            href={`#${endpoint.anchor}`}
                            onClick={onNavigate}
                            className="flex items-center gap-2 rounded-md px-1.5 py-1 text-[0.8125rem] text-ink-muted transition-colors hover:bg-paper-2 hover:text-ink"
                          >
                            <MethodTag method={endpoint.method} size="sm" />
                            <span className="truncate">{endpoint.label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="border-t border-rule px-2 pt-5 text-[0.8125rem] leading-relaxed text-ink-muted">
        <p>
          <Link href="/versoes/" className="hover:text-ink">
            Versão <span className="tabular font-medium text-ink">{docsMeta.version}</span>
            <span className="ml-1.5 underline decoration-brand decoration-2 underline-offset-4">ver mudanças</span>
          </Link>
        </p>
        <p className="tabular">Atualizada em {docsMeta.updated}</p>
      </div>
    </nav>
  );
}
