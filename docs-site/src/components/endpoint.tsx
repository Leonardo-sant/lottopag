import type { ReactNode } from "react";
import { docsMeta, type Method } from "@docs/content/nav";
import { CopyButton } from "./copy-button";
import { MethodTag, RoutePath } from "./method-tag";

export type Effect = "read" | "prepares" | "creates" | "deletes" | "changes" | "money";

const effects: Record<Effect, { label: string; className: string }> = {
  read: { label: "Somente leitura", className: "bg-white text-ink-muted ring-rule" },
  prepares: { label: "Cria intenção · não envia dinheiro", className: "bg-brand-wash text-ink ring-brand/55" },
  creates: { label: "Cria recurso no provedor", className: "bg-brand-wash text-ink ring-brand/55" },
  deletes: { label: "Exclui recurso no provedor", className: "bg-brand-wash text-ink ring-brand/55" },
  changes: { label: "Altera a entrega de notificações", className: "bg-brand-wash text-ink ring-brand/55" },
  money: { label: "Envia dinheiro real", className: "bg-ink text-brand ring-ink" },
};

/** Uma rota da API: régua forte, título, barra do caminho e ficha (autenticação, escopo, efeito). */
export function Endpoint({
  id,
  method,
  path,
  title,
  auth,
  scope,
  effect,
  children,
}: {
  id: string;
  method: Method;
  path: string;
  title: string;
  auth: string;
  scope?: string;
  effect?: Effect;
  children: ReactNode;
}) {
  const fx = effect ? effects[effect] : null;
  return (
    <section id={id} data-spy className="mt-20 max-w-[760px] border-t-2 border-ink pt-6">
      <h2 className="text-[1.5rem] font-semibold tracking-[-0.02em] text-ink">
        <a href={`#${id}`} data-plain className="group">
          {title}
          <span aria-hidden className="ml-2 text-mist opacity-0 transition-opacity group-hover:opacity-100">
            #
          </span>
        </a>
      </h2>

      <div className="surface-dark mt-4 flex items-center gap-3 rounded-lg bg-coal-900 py-2 pr-2 pl-2.5 ring-1 ring-coal-700">
        <MethodTag method={method} surface="dark" />
        <span className="min-w-0 flex-1 overflow-x-auto text-[0.875rem] whitespace-nowrap text-white [scrollbar-width:none]">
          <RoutePath path={path} surface="dark" />
        </span>
        <CopyButton text={`${docsMeta.baseUrl}${path}`} label={`Copiar URL de ${method} ${path}`} />
      </div>

      <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm">
        <div className="flex items-center gap-2">
          <dt className="text-ink-muted">Autenticação</dt>
          <dd className="font-medium text-ink">{auth}</dd>
        </div>
        {scope && (
          <div className="flex items-center gap-2">
            <dt className="text-ink-muted">Escopo</dt>
            <dd>
              <code className="inline-code">{scope}</code>
            </dd>
          </div>
        )}
        {fx && (
          <div className="flex items-center gap-2">
            <dt className="sr-only">Efeito</dt>
            <dd className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${fx.className}`}>
              {fx.label}
            </dd>
          </div>
        )}
      </dl>

      {children}
    </section>
  );
}
