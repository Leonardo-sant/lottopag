"use client";

import Link from "next/link";
import { Check, FileText, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

/** Ações de IA no topo da página: copiar o Markdown da página e abrir a versão .md. */
export function AiActions({ markdown, mdPath }: { markdown: string; mdPath: string }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setState("done");
    } catch {
      setState("error");
    }
  }

  const pill =
    "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-medium ring-1 ring-inset transition-colors duration-200";

  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      <button type="button" onClick={copy} className={`${pill} bg-ink text-white ring-ink hover:bg-coal-700`}>
        {state === "done" ? (
          <Check aria-hidden className="size-3.5 text-brand" strokeWidth={2.5} />
        ) : (
          <Sparkles aria-hidden className="size-3.5 text-brand" strokeWidth={2} />
        )}
        <span aria-live="polite">
          {state === "done" ? "Markdown copiado" : state === "error" ? "Não foi possível copiar" : "Copiar para IA"}
        </span>
      </button>
      <a href={mdPath} data-plain className={`${pill} bg-white text-ink ring-rule hover:ring-ink/30`}>
        <FileText aria-hidden className="size-3.5 text-ink-muted" strokeWidth={2} />
        Ver em Markdown
      </a>
      <Link href="/ia/" data-plain className="ml-1 text-[0.8125rem] text-ink-muted underline decoration-rule decoration-2 underline-offset-4 hover:text-ink hover:decoration-brand">
        Como usar com assistentes de IA
      </Link>
    </div>
  );
}
