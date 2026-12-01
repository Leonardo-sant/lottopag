import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { allPages, docsMeta } from "@docs/content/nav";
import type { LaneId, SeqStep } from "@docs/content/flow";
import { aiPageFor } from "@docs/content/ai-docs";
import { AiActions } from "./ai-actions";
import { PageRail } from "./page-rail";
import { SequenceDiagram } from "./sequence-diagram";
import { SpyProvider } from "./spy";

/** Moldura de uma página da documentação: título, diagrama do fluxo, conteúdo, sumário e paginação. */
export function DocPage({
  href,
  title,
  lead,
  flow,
  outline,
  children,
}: {
  href: string;
  title: string;
  lead: ReactNode;
  flow?: { lanes: LaneId[]; steps: SeqStep[]; caption: string };
  outline: { anchor: string; label: string }[];
  children: ReactNode;
}) {
  const aiPage = aiPageFor(href);
  const index = allPages.findIndex((page) => page.href === href);
  const prev = index > 0 ? allPages[index - 1] : null;
  const next = index >= 0 && index < allPages.length - 1 ? allPages[index + 1] : null;

  return (
    <SpyProvider>
      <div className="mx-auto max-w-[1180px] px-4 pt-10 pb-16 sm:px-8 lg:px-12 lg:pt-14 xl:grid xl:grid-cols-[minmax(0,1fr)_220px] xl:gap-14">
        <article className="min-w-0">
          <h1 className="max-w-[22ch] text-[2.125rem] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[2.75rem]">
            {title}
          </h1>
          <div className="mt-5 max-w-[64ch] text-[1.0625rem] leading-relaxed text-ink-muted sm:text-[1.125rem]">
            {lead}
          </div>
          {aiPage && <AiActions markdown={aiPage.markdown} mdPath={`/md/${aiPage.slug}.md`} />}

          {flow && <SequenceDiagram lanes={flow.lanes} steps={flow.steps} caption={flow.caption} />}

          <div className="prose-doc">{children}</div>

          <nav aria-label="Paginação" className="mt-24 grid max-w-[760px] gap-3 border-t-2 border-ink pt-6 sm:grid-cols-2">
            {prev ? (
              <Link
                href={prev.href}
                className="group rounded-lg px-4 py-3 ring-1 ring-rule transition-colors hover:bg-white hover:ring-ink/30"
              >
                <span className="flex items-center gap-1.5 text-[0.8125rem] text-ink-muted">
                  <ArrowLeft aria-hidden className="size-3.5 transition-transform duration-300 ease-out-expo group-hover:-translate-x-0.5" />
                  Anterior
                </span>
                <span className="mt-1 block font-semibold text-ink">{prev.title}</span>
              </Link>
            ) : (
              <span aria-hidden />
            )}
            {next && (
              <Link
                href={next.href}
                className="group rounded-lg px-4 py-3 text-right ring-1 ring-rule transition-colors hover:bg-white hover:ring-ink/30"
              >
                <span className="flex items-center justify-end gap-1.5 text-[0.8125rem] text-ink-muted">
                  Próximo
                  <ArrowRight aria-hidden className="size-3.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block font-semibold text-ink">{next.title}</span>
              </Link>
            )}
          </nav>

          <footer className="mt-10 max-w-[760px] text-[0.8125rem] leading-relaxed text-ink-muted">
            {docsMeta.product} · versão {docsMeta.version} · atualizada em {docsMeta.updated}. Os exemplos usam valores
            ilustrativos; nenhuma chamada desta página é executada pelo navegador.
          </footer>
        </article>

        <aside className="hidden xl:block">
          <PageRail outline={outline} steps={flow?.steps} lanes={flow?.lanes} />
        </aside>
      </div>
    </SpyProvider>
  );
}
