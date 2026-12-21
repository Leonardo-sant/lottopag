import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { DocPage } from "@docs/components/doc-page";
import { C, List, Section } from "@docs/components/section";
import { currentVersion, versions } from "@docs/content/versions";

export const metadata: Metadata = {
  title: "Histórico de versões",
  description: "O que mudou em cada versão da documentação da API Lottopag.",
};

const anchorFor = (version: string) => `v${version.replace(/\./g, "-")}`;

export default function Versoes() {
  return (
    <DocPage
      href="/versoes/"
      title="Histórico de versões"
      lead={
        <p>
          A documentação está na versão <strong className="font-semibold">{currentVersion.version}</strong>, de{" "}
          {currentVersion.date}. Abaixo, o que mudou em cada versão, da mais recente para a mais antiga.
        </p>
      }
      outline={[
        { anchor: "como-funciona", label: "Como funciona o versionamento" },
        ...versions.map((entry) => ({ anchor: anchorFor(entry.version), label: `Versão ${entry.version}` })),
      ]}
    >
      <Section id="como-funciona" title="Como funciona o versionamento">
        <List
          items={[
            <>
              Cada atualização da documentação ganha um número de versão, mostrado no topo do site e no menu lateral.
            </>,
            <>
              As rotas continuam em <C>/v1</C>: a versão da documentação não muda a URL base nem os caminhos da API.
            </>,
            <>
              Mudanças marcadas com <span className="font-semibold text-ink">Atenção</span> podem exigir ajuste em
              integrações já em produção. Leia essas primeiro.
            </>,
          ]}
        />
      </Section>

      {versions.map((entry) => (
        <section key={entry.version} id={anchorFor(entry.version)} data-spy className="mt-16 max-w-[760px]">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t-2 border-ink pt-6">
            <h2 className="text-[1.5rem] font-semibold tracking-[-0.02em] text-ink">
              <a href={`#${anchorFor(entry.version)}`} data-plain className="group">
                Versão {entry.version}
                <span aria-hidden className="ml-2 text-mist opacity-0 transition-opacity group-hover:opacity-100">
                  #
                </span>
              </a>
            </h2>
            {entry === currentVersion && (
              <span className="rounded-full bg-brand px-2 py-0.5 text-[0.75rem] font-semibold text-coal-950">Atual</span>
            )}
            <time dateTime={entry.isoDate} className="tabular text-[0.875rem] text-ink-muted">
              {entry.date}
            </time>
          </div>
          <p className="!mt-2 font-medium text-ink">{entry.title}</p>
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {entry.changes.map((change) => (
              <li key={change.text} className="flex gap-3 py-3 text-[0.9375rem] leading-relaxed text-ink">
                {change.attention ? (
                  <span className="mt-0.5 h-fit shrink-0 rounded bg-ink px-1.5 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-brand">
                    Atenção
                  </span>
                ) : (
                  <span aria-hidden className="mt-[0.7em] h-0.5 w-2 shrink-0 bg-brand-ink" />
                )}
                <span>
                  {change.text}
                  {change.href && (
                    <>
                      {" "}
                      <Link href={change.href} className="whitespace-nowrap">
                        Ver na documentação
                      </Link>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Callout title="Versões anteriores">
        <p>
          O site mostra sempre a versão atual. Para saber o que mudou desde a versão que a sua integração seguiu, compare
          as entradas acima a partir dela.
        </p>
      </Callout>
    </DocPage>
  );
}
