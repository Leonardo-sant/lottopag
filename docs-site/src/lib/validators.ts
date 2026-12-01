/** Validações que espelham as regras documentadas da API. Rodam só no navegador. */

export type Check = { ok: boolean; message: string };

const KEY_CHARS = /^[A-Za-z0-9_.:-]+$/;

/** Idempotency-Key: 1 a 128 caracteres entre letras, dígitos, _, ponto, dois-pontos e hífen. */
export function validateIdempotencyKey(key: string): Check & { invalidChars: string[] } {
  if (key.length === 0) return { ok: false, message: "A chave não pode ser vazia.", invalidChars: [] };
  const invalidChars = Array.from(new Set(Array.from(key).filter((ch) => !/[A-Za-z0-9_.:-]/.test(ch))));
  if (key.length > 128) {
    return { ok: false, message: `${key.length} caracteres: o máximo é 128.`, invalidChars };
  }
  if (!KEY_CHARS.test(key)) {
    const shown = invalidChars.map((ch) => (ch === " " ? "espaço" : `“${ch}”`)).join(", ");
    return { ok: false, message: `Caracteres não aceitos: ${shown}.`, invalidChars };
  }
  return { ok: true, message: `Chave válida (${key.length} de 128 caracteres).`, invalidChars };
}

/** Data de hoje (YYYY-MM-DD) no fuso America/Sao_Paulo. */
export function todayInSaoPaulo(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return parts; // en-CA já formata como YYYY-MM-DD
}

export function addDays(iso: string, days: number) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export type RangeCheck = {
  status: "ok" | "edge" | "error";
  messages: string[];
  query: string;
};

/** Período do extrato: from/to opcionais, to não futura, intervalo máximo de 31 dias. */
export function validateStatementRange(from: string, to: string, today = todayInSaoPaulo()): RangeCheck {
  const messages: string[] = [];
  let status: RangeCheck["status"] = "ok";
  const query = [from && `from=${from}`, to && `to=${to}`].filter(Boolean).join("&");

  if (!from && !to) {
    return {
      status: "ok",
      messages: [`Sem datas: a API usa os últimos 30 dias até hoje (${today}), no fuso America/Sao_Paulo.`],
      query: "",
    };
  }
  for (const [label, value] of [
    ["from", from],
    ["to", to],
  ] as const) {
    if (value && !ISO_DATE.test(value)) {
      return { status: "error", messages: [`${label} precisa estar no formato YYYY-MM-DD.`], query };
    }
  }
  if (to && to > today) {
    status = "error";
    messages.push(`to (${to}) está no futuro: hoje em São Paulo é ${today}.`);
  }
  if (from && to) {
    const span = daysBetween(from, to);
    if (span < 0) {
      status = "error";
      messages.push("from é posterior a to.");
    } else if (span > 31) {
      status = "error";
      messages.push(`Intervalo de ${span} dias: o máximo é 31. Divida em janelas menores.`);
    } else if (span >= 30) {
      if (status === "ok") status = "edge";
      messages.push(`Intervalo de ${span} dias, no limite de 31. Confirme em homologação como as datas-limite são contadas.`);
    } else {
      messages.push(`Intervalo de ${span} dias, dentro do limite de 31.`);
    }
  } else {
    if (status === "ok") status = "edge";
    messages.push(
      from
        ? "Só from informado: valide em homologação qual data final a API assume."
        : "Só to informado: valide em homologação qual data inicial a API assume.",
    );
  }
  if (status !== "error") messages.push("Lembre: cada consulta retorna até 20 itens; confira possiblyTruncated.");
  return { status, messages, query };
}
