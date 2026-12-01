"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId, useMemo } from "react";
import { highlight } from "@docs/lib/highlight";
import { codeLangs, renderRequest, secretVars, type ApiRequest, type VarName } from "@docs/lib/request";
import { CopyButton } from "./copy-button";
import { effectiveValue, useDocsStore } from "./docs-store";

function mask(value: string) {
  return value.length <= 4 ? "••••" : `••••${value.slice(-4)}`;
}

/**
 * Requisição de exemplo em curl, Node.js ou Python. Usa os valores que o leitor informou em
 * "Seus valores"; segredos aparecem mascarados na tela e completos na cópia.
 */
export function RequestExample({ request, title }: { request: ApiRequest; title?: string }) {
  const { lang, setLang, values, setValuesOpen } = useDocsStore();
  const tabsId = useId();

  const { shown, copied, filled } = useMemo(() => {
    const real = (name: VarName) => effectiveValue(values, name) || null;
    const display = (name: VarName) => {
      const value = real(name);
      return value && secretVars.includes(name) ? mask(value) : value;
    };
    const used = (["CLIENT_ID", "CLIENT_SECRET", "ACCESS_TOKEN", "INTENT_ID", "IDEMPOTENCY_KEY"] as VarName[]).filter((n) =>
      values[n]?.trim(),
    );
    return {
      shown: renderRequest(request, lang, display),
      copied: renderRequest(request, lang, real),
      filled: used.length,
    };
  }, [request, lang, values]);

  const tokens = highlight(shown, lang === "curl" ? "bash" : lang === "node" ? "js" : "python");

  return (
    <figure className="surface-dark mt-5 max-w-[760px] overflow-hidden rounded-lg bg-coal-900 ring-1 ring-coal-700">
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-rule-dark py-1.5 pr-2 pl-1.5">
        <div role="tablist" aria-label="Linguagem do exemplo" className="flex items-center">
          {codeLangs.map((item) => {
            const selected = item.id === lang;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`${tabsId}-${item.id}`}
                aria-selected={selected}
                onClick={() => setLang(item.id)}
                className={`relative h-7 rounded-md px-2.5 text-xs font-medium transition-colors duration-200 ${
                  selected ? "text-white" : "text-mist hover:text-white"
                }`}
              >
                {item.label}
                {selected && <span aria-hidden className="absolute inset-x-2.5 -bottom-[7px] h-0.5 rounded-full bg-brand" />}
              </button>
            );
          })}
        </div>
        {title && <span className="hidden truncate text-xs text-mist sm:inline">{title}</span>}
        <span className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setValuesOpen(true)}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-mist transition-colors duration-200 hover:bg-white/10 hover:text-white"
          >
            <SlidersHorizontal aria-hidden className="size-3.5" strokeWidth={2} />
            {filled ? `Seus valores (${filled})` : "Usar meus valores"}
          </button>
          <CopyButton text={copied} label={`Copiar exemplo em ${codeLangs.find((l) => l.id === lang)?.label}`} />
        </span>
      </figcaption>
      {title && <p className="!mt-0 !max-w-none border-b border-rule-dark px-4 py-1.5 text-xs !text-mist sm:hidden">{title}</p>}
      <pre role="tabpanel" aria-labelledby={`${tabsId}-${lang}`} className="code-scroll overflow-x-auto px-4 py-4 text-[0.8125rem] leading-[1.7]">
        <code className="font-mono">
          {tokens.map((token, index) => (
            <span key={index} className={`tok-${token.type}`}>
              {token.value}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
