"use client";

import { Check, CircleAlert, Clock, RefreshCw, TriangleAlert, Wrench } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { addDays, todayInSaoPaulo, validateIdempotencyKey, validateStatementRange } from "@docs/lib/validators";
import { CopyButton } from "./copy-button";
import { useDocsStore } from "./docs-store";

/* ---------- Moldura comum ---------- */

function ToolFrame({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="mt-10 max-w-[760px] border-t-2 border-ink">
      <div className="flex items-start gap-3 border-b border-rule py-4">
        <Wrench aria-hidden className="mt-1 size-4 shrink-0 text-brand-ink" strokeWidth={2} />
        <div>
          <h3 className="text-[1.0625rem] font-semibold text-ink">{title}</h3>
          <p className="!mt-1 !max-w-none text-[0.875rem] !leading-snug !text-ink-muted">{intro}</p>
        </div>
      </div>
      <div className="border-b border-rule py-5">{children}</div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
  htmlFor,
  code = true,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  htmlFor: string;
  /** Rótulo em fonte de código só quando é um identificador real (header, campo, parâmetro). */
  code?: boolean;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={`block text-[0.8125rem] font-semibold text-ink ${code ? "font-mono" : ""}`}>
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="!mt-1 !max-w-none text-[0.75rem] !leading-snug !text-ink-muted">{hint}</p>}
    </div>
  );
}

const inputClass =
  "h-10 w-full min-w-0 rounded-lg bg-white px-3 font-mono text-[0.8125rem] text-ink ring-1 ring-rule outline-none placeholder:font-sans placeholder:text-ink-muted/70 focus:bg-white focus:ring-2 focus:ring-brand-ink";

type Tone = "ok" | "edge" | "error" | "idle";

function Verdict({ tone, children }: { tone: Tone; children: ReactNode }) {
  const styles: Record<Tone, string> = {
    ok: "bg-ink text-white",
    edge: "bg-brand-wash text-ink ring-1 ring-inset ring-brand/55",
    error: "bg-[#fbe9e6] text-[#7a2116] ring-1 ring-inset ring-[#e8b4ab]",
    idle: "bg-paper text-ink-muted ring-1 ring-inset ring-rule",
  };
  const Icon = tone === "ok" ? Check : tone === "edge" ? TriangleAlert : tone === "error" ? CircleAlert : Clock;
  return (
    <div role="status" aria-live="polite" className={`mt-5 flex gap-2.5 rounded-lg px-4 py-3 text-[0.875rem] leading-relaxed ${styles[tone]}`}>
      <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${tone === "ok" ? "text-brand" : ""}`} strokeWidth={2.25} />
      <div className="min-w-0 [&_p]:!mt-0 [&_p]:!max-w-none [&_p]:!text-inherit">{children}</div>
    </div>
  );
}

/* ---------- Assinatura do webhook ---------- */

async function hmacHex(secret: string, message: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

const sampleBody = '{"exemplo":"cole aqui o corpo bruto exatamente como recebido"}';

/** Vetor de teste fictício publicado no guia: corpo de exatamente dois bytes, sem quebra de linha. */
export const signatureTestVector = {
  secret: "exemplo-segredo",
  timestamp: "1765713600",
  webhookId: "11111111-1111-4111-8111-111111111111",
  body: "{}",
  signature: "sha256=fe3ac46598027059830ddcbabdad63091aba9c3565f2ada6bf47291fa6ced310",
} as const;

/** Calcula a assinatura esperada de uma notificação e compara com a recebida. Roda só no navegador. */
export function SignatureTool() {
  const id = useId();
  const [secret, setSecret] = useState("");
  const [timestamp, setTimestamp] = useState("");
  const [webhookId, setWebhookId] = useState("");
  const [body, setBody] = useState(sampleBody);
  const [received, setReceived] = useState("");
  const [expected, setExpected] = useState("");
  // Relógio de referência para avisar sobre timestamps antigos; atualizado ao editar o timestamp.
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  const message = `${timestamp}.${webhookId}.${body}`;
  const ready = Boolean(secret && timestamp && webhookId);

  useEffect(() => {
    let alive = true;
    if (!ready) return;
    hmacHex(secret, message).then((hex) => {
      if (alive) setExpected(`sha256=${hex}`);
    });
    return () => {
      alive = false;
    };
  }, [ready, secret, message]);

  const signature = ready ? expected : "";
  const receivedClean = received.trim();
  const formatOk = /^sha256=[0-9a-fA-F]{64}$/.test(receivedClean);
  const matches = formatOk && signature && receivedClean.toLowerCase() === signature.toLowerCase();
  const age = /^\d+$/.test(timestamp) ? now - Number(timestamp) : null;

  return (
    <ToolFrame
      title="Calcular e conferir a assinatura"
      intro="Cole os headers e o corpo bruto de uma entrega. O cálculo usa a Web Crypto deste navegador; nada é enviado."
    >
      <button
        type="button"
        onClick={() => {
          const v = signatureTestVector;
          setSecret(v.secret);
          setTimestamp(v.timestamp);
          setWebhookId(v.webhookId);
          setBody(v.body);
          setReceived(v.signature);
          setNow(Math.floor(Date.now() / 1000));
        }}
        className="mb-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-[0.8125rem] font-medium text-ink ring-1 ring-rule hover:bg-paper"
      >
        Usar o vetor de teste
      </button>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="signingSecret" htmlFor={`${id}-secret`} hint="Exatamente como recebido no PUT /v1/webhook (texto UTF-8).">
          <input id={`${id}-secret`} type="password" autoComplete="off" spellCheck={false} className={inputClass} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="segredo de assinatura" />
        </Field>
        <Field label="X-Webhook-Id" htmlFor={`${id}-wid`}>
          <input id={`${id}-wid`} spellCheck={false} className={inputClass} value={webhookId} onChange={(e) => setWebhookId(e.target.value)} placeholder="id da entrega" />
        </Field>
        <Field label="X-Webhook-Timestamp" htmlFor={`${id}-ts`} hint="Unix em segundos.">
          <div className="flex gap-1.5">
            <input id={`${id}-ts`} inputMode="numeric" spellCheck={false} className={inputClass} value={timestamp} onChange={(e) => {
                setTimestamp(e.target.value.trim());
                setNow(Math.floor(Date.now() / 1000));
              }} placeholder="1764612000" />
            <button
              type="button"
              onClick={() => {
                const t = Math.floor(Date.now() / 1000);
                setNow(t);
                setTimestamp(String(t));
              }}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[0.8125rem] font-medium text-ink ring-1 ring-rule bg-white hover:bg-paper"
            >
              <RefreshCw aria-hidden className="size-3.5" strokeWidth={2} />
              Agora
            </button>
          </div>
        </Field>
        <Field label="X-Webhook-Signature" htmlFor={`${id}-sig`} hint="Opcional: para comparar com a calculada.">
          <input id={`${id}-sig`} spellCheck={false} className={inputClass} value={received} onChange={(e) => setReceived(e.target.value)} placeholder="sha256=…" />
        </Field>
        <div className="sm:col-span-2">
          <Field code={false} label="Corpo bruto" htmlFor={`${id}-body`} hint="Os bytes exatos recebidos. Um espaço a mais muda a assinatura.">
            <textarea
              id={`${id}-body`}
              rows={4}
              spellCheck={false}
              className={`${inputClass} h-auto resize-y py-2.5 leading-relaxed`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="mt-5">
        <p className="!mt-0 text-[0.75rem] font-semibold text-ink-muted">Mensagem assinada</p>
        <p className="!mt-1 !max-w-none overflow-x-auto rounded-md bg-paper px-3 py-2 font-mono text-[0.75rem] whitespace-pre !text-ink ring-1 ring-rule">
          <span className="text-brand-ink">{timestamp || "‹timestamp›"}</span>.
          <span className="text-brand-ink">{webhookId || "‹id›"}</span>.{body || "‹corpo›"}
        </p>
      </div>

      {!ready ? (
        <Verdict tone="idle">
          <p>Preencha signingSecret, X-Webhook-Id e X-Webhook-Timestamp para calcular.</p>
        </Verdict>
      ) : (
        <>
          <div className="surface-dark mt-5 flex items-center gap-3 rounded-lg bg-coal-900 py-2 pr-2 pl-4 ring-1 ring-coal-700">
            <span className="shrink-0 text-xs text-mist">Esperada</span>
            <code className="code-raw min-w-0 flex-1 overflow-x-auto font-mono text-[0.75rem] whitespace-nowrap text-brand [scrollbar-width:none]">{signature || "calculando…"}</code>
            {signature && <CopyButton text={signature} label="Copiar assinatura esperada" />}
          </div>
          {receivedClean ? (
            !formatOk ? (
              <Verdict tone="error">
                <p>A assinatura recebida não tem o formato <span className="font-mono">sha256=</span> + 64 dígitos hexadecimais.</p>
              </Verdict>
            ) : matches ? (
              <Verdict tone="ok">
                <p>Assinaturas iguais: a entrega é autêntica para esse corpo e esses headers.</p>
              </Verdict>
            ) : (
              <Verdict tone="error">
                <p>
                  Assinaturas diferentes. Confira se o corpo é o bruto (sem parse e re-serialização), se o segredo é o atual e
                  se timestamp e id são os da mesma entrega.
                </p>
              </Verdict>
            )
          ) : null}
          {age !== null && Math.abs(age) > 600 && timestamp !== signatureTestVector.timestamp && (
            <Verdict tone="edge">
              <p>
                O timestamp está a {Math.round(Math.abs(age) / 60)} minutos do relógio atual. Aplique a tolerância de replay
                combinada com a Lottopag.
              </p>
            </Verdict>
          )}
        </>
      )}
    </ToolFrame>
  );
}

/* ---------- Idempotency-Key ---------- */

/** Valida uma Idempotency-Key e gera uma nova. Pode enviá-la para "Seus valores". */
export function IdempotencyTool() {
  const id = useId();
  const { values, setValue } = useDocsStore();
  const [key, setKey] = useState("");
  const check = key ? validateIdempotencyKey(key) : null;
  const inUse = key && values.IDEMPOTENCY_KEY === key;

  return (
    <ToolFrame
      title="Validar ou gerar uma Idempotency-Key"
      intro="Confere as regras da confirmação: de 1 a 128 caracteres entre letras, dígitos, _, ponto, dois-pontos e hífen."
    >
      <Field label="Idempotency-Key" htmlFor={`${id}-key`}>
        <div className="flex gap-1.5">
          <input
            id={`${id}-key`}
            spellCheck={false}
            className={inputClass}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="ex.: pedido-8812:pix"
          />
          <button
            type="button"
            onClick={() => setKey(crypto.randomUUID())}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[0.8125rem] font-medium text-ink ring-1 ring-rule bg-white hover:bg-paper"
          >
            <RefreshCw aria-hidden className="size-3.5" strokeWidth={2} />
            Gerar UUID
          </button>
        </div>
      </Field>
      {check ? (
        <Verdict tone={check.ok ? "ok" : "error"}>
          <p>{check.message}</p>
          {check.ok && (
            <p className="!mt-2">
              <button
                type="button"
                disabled={Boolean(inUse)}
                onClick={() => setValue("IDEMPOTENCY_KEY", key)}
                className="font-semibold underline decoration-brand decoration-2 underline-offset-4 disabled:no-underline disabled:opacity-70"
              >
                {inUse ? "Em uso nos exemplos" : "Usar nos exemplos desta página"}
              </button>
            </p>
          )}
        </Verdict>
      ) : (
        <Verdict tone="idle">
          <p>Digite uma chave ou gere um UUID. Lembre: uma chave por pagamento, a mesma em todas as repetições.</p>
        </Verdict>
      )}
    </ToolFrame>
  );
}

/* ---------- Período do extrato ---------- */

/** Confere from/to do extrato contra as regras e monta a query. */
export function StatementRangeTool() {
  const id = useId();
  const today = todayInSaoPaulo();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const result = validateStatementRange(from, to, today);
  const tone: Tone = result.status === "ok" ? "ok" : result.status;

  const preset = (days: number) => {
    setTo(today);
    setFrom(addDays(today, -days));
  };

  return (
    <ToolFrame
      title="Conferir o período do extrato"
      intro="Datas em YYYY-MM-DD, final não futura e no máximo 31 dias de intervalo. Hoje é calculado no fuso America/Sao_Paulo."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="from" htmlFor={`${id}-from`}>
          <input id={`${id}-from`} type="date" className={inputClass} value={from} max={today} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="to" htmlFor={`${id}-to`}>
          <input id={`${id}-to`} type="date" className={inputClass} value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[
          ["Últimos 7 dias", 7],
          ["Últimos 30 dias", 30],
          ["Testar 40 dias", 40],
        ].map(([label, days]) => (
          <button
            key={label}
            type="button"
            onClick={() => preset(days as number)}
            className="rounded-full px-3 py-1 text-[0.8125rem] text-ink ring-1 ring-rule bg-white hover:bg-paper"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setFrom("");
            setTo("");
          }}
          className="rounded-full px-3 py-1 text-[0.8125rem] text-ink-muted ring-1 ring-rule bg-white hover:bg-paper hover:text-ink"
        >
          Sem datas
        </button>
      </div>
      <Verdict tone={tone}>
        {result.messages.map((message) => (
          <p key={message}>{message}</p>
        ))}
      </Verdict>
      {result.query && result.status !== "error" && (
        <div className="surface-dark mt-3 flex items-center gap-3 rounded-lg bg-coal-900 py-2 pr-2 pl-4 ring-1 ring-coal-700">
          <code className="code-raw min-w-0 flex-1 overflow-x-auto font-mono text-[0.75rem] whitespace-nowrap text-white [scrollbar-width:none]">
            /v1/statements?<span className="text-brand">{result.query}</span>
          </code>
          <CopyButton text={`/v1/statements?${result.query}`} label="Copiar caminho com a query" />
        </div>
      )}
    </ToolFrame>
  );
}
