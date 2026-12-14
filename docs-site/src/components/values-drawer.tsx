"use client";

import { Eye, EyeOff, RefreshCw, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { docsMeta } from "@docs/content/nav";
import { secretVars, type VarName } from "@docs/lib/request";
import { useDocsStore } from "./docs-store";
import { validateIdempotencyKey } from "@docs/lib/validators";

const fields: { name: VarName; label: string; hint: string; placeholder: string }[] = [
  { name: "BASE_URL", label: "URL base", hint: "Endereço da API.", placeholder: docsMeta.baseUrl },
  { name: "CLIENT_ID", label: "client_id", hint: "Client ID gerado no Internet Banking da Lottopag.", placeholder: "seu client_id" },
  { name: "CLIENT_SECRET", label: "client_secret", hint: "Segredo da integração.", placeholder: "seu client_secret" },
  { name: "ACCESS_TOKEN", label: "access_token", hint: "Retornado por POST /oauth/token. Vale 30 minutos.", placeholder: "token Bearer" },
  { name: "INTENT_ID", label: "intent_id", hint: "UUID devolvido ao preparar um pagamento.", placeholder: "UUID da intenção" },
  {
    name: "IDEMPOTENCY_KEY",
    label: "Idempotency-Key",
    hint: "Uma chave por pagamento, estável nas repetições da confirmação.",
    placeholder: "chave deste pagamento",
  },
];

function uuid() {
  return crypto.randomUUID();
}

/** Painel "Seus valores": preenche os exemplos de código. Nada é salvo nem enviado. */
export function ValuesDrawer() {
  const { values, setValue, clearValues, valuesOpen, setValuesOpen } = useDocsStore();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [revealed, setRevealed] = useState<Partial<Record<VarName, boolean>>>({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (valuesOpen && !dialog.open) dialog.showModal();
    else if (!valuesOpen && dialog.open) dialog.close();
  }, [valuesOpen]);

  const keyCheck = values.IDEMPOTENCY_KEY ? validateIdempotencyKey(values.IDEMPOTENCY_KEY) : null;

  return (
    <dialog
      ref={dialogRef}
      onClose={() => setValuesOpen(false)}
      onClick={(event) => {
        if (event.target === dialogRef.current) setValuesOpen(false);
      }}
      aria-labelledby="valores-titulo"
      className="values-sheet m-0 ml-auto h-dvh max-h-none w-[min(420px,100vw)] max-w-none bg-paper p-0 text-ink shadow-[-24px_0_60px_-24px_rgb(5_5_6/0.45)]"
    >
      <div className="flex h-full flex-col">
        <header className="surface-dark flex items-center justify-between gap-3 bg-coal-900 px-5 py-4">
          <h2 id="valores-titulo" className="text-[1.0625rem] font-semibold text-white">
            Seus valores
          </h2>
          <button
            type="button"
            onClick={() => setValuesOpen(false)}
            className="inline-flex size-9 items-center justify-center rounded-lg text-mist ring-1 ring-inset ring-white/15 hover:bg-white/5 hover:text-white"
            aria-label="Fechar"
          >
            <X aria-hidden className="size-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <p className="flex gap-2.5 rounded-lg bg-white px-3.5 py-3 text-[0.8125rem] leading-relaxed text-ink-muted ring-1 ring-rule">
            <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-ink" strokeWidth={2} />
            <span>
              Os valores preenchem os exemplos de código desta aba. Ficam só na memória do navegador: nada é salvo nem
              enviado, e recarregar a página apaga tudo. Segredos aparecem mascarados na tela e completos ao copiar.
            </span>
          </p>

          <div className="mt-6 space-y-5">
            {fields.map((field) => {
              const secret = secretVars.includes(field.name);
              const visible = revealed[field.name];
              const id = `valor-${field.name}`;
              return (
                <div key={field.name}>
                  <label htmlFor={id} className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[0.8125rem] font-semibold text-ink">{field.label}</span>
                    <span className="font-mono text-[0.6875rem] text-ink-muted">{field.name}</span>
                  </label>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <input
                      id={id}
                      type={secret && !visible ? "password" : "text"}
                      autoComplete="off"
                      spellCheck={false}
                      value={values[field.name] ?? ""}
                      placeholder={field.placeholder}
                      onChange={(event) => setValue(field.name, event.target.value)}
                      aria-describedby={`${id}-hint`}
                      className="h-10 min-w-0 flex-1 rounded-lg bg-white px-3 font-mono text-[0.8125rem] text-ink ring-1 ring-rule outline-none placeholder:font-sans placeholder:text-ink-muted/70 focus:ring-2 focus:ring-brand-ink"
                    />
                    {secret && (
                      <button
                        type="button"
                        onClick={() => setRevealed((r) => ({ ...r, [field.name]: !visible }))}
                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-ink-muted ring-1 ring-rule hover:bg-white hover:text-ink"
                        aria-label={visible ? `Ocultar ${field.label}` : `Mostrar ${field.label}`}
                      >
                        {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
                      </button>
                    )}
                    {field.name === "IDEMPOTENCY_KEY" && (
                      <button
                        type="button"
                        onClick={() => setValue("IDEMPOTENCY_KEY", uuid())}
                        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[0.8125rem] font-medium text-ink ring-1 ring-rule hover:bg-white"
                      >
                        <RefreshCw aria-hidden className="size-3.5" strokeWidth={2} />
                        Gerar
                      </button>
                    )}
                  </div>
                  <p id={`${id}-hint`} className="mt-1.5 text-[0.75rem] leading-snug text-ink-muted">
                    {field.name === "IDEMPOTENCY_KEY" && keyCheck && !keyCheck.ok ? (
                      <span className="font-medium text-[#9b2c1f]">{keyCheck.message}</span>
                    ) : (
                      field.hint
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-rule px-5 py-4">
          <button
            type="button"
            onClick={clearValues}
            className="text-[0.875rem] font-medium text-ink-muted underline decoration-rule decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink"
          >
            Limpar tudo
          </button>
          <button
            type="button"
            onClick={() => setValuesOpen(false)}
            className="inline-flex h-10 items-center rounded-full bg-brand px-5 text-[0.875rem] font-semibold text-coal-950 hover:bg-brand-soft"
          >
            Aplicar aos exemplos
          </button>
        </footer>
      </div>
    </dialog>
  );
}
