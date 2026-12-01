"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyButton({
  text,
  label = "Copiar",
  surface = "dark",
  className = "",
}: {
  text: string;
  label?: string;
  surface?: "dark" | "light";
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("error");
    }
  }

  const tone =
    surface === "dark"
      ? "text-mist hover:bg-white/10 hover:text-white"
      : "text-ink-muted hover:bg-paper-2 hover:text-ink";

  return (
    <button
      type="button"
      onClick={copy}
      title={label}
      className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-200 ${tone} ${className}`}
    >
      {state === "done" ? (
        <Check aria-hidden className="size-3.5 text-brand" strokeWidth={2.5} />
      ) : (
        <Copy aria-hidden className="size-3.5" strokeWidth={2} />
      )}
      <span aria-live="polite">
        {state === "done" ? "Copiado" : state === "error" ? "Selecione e copie" : "Copiar"}
      </span>
    </button>
  );
}
