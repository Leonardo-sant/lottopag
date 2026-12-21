import type { ApiRequest } from "@docs/lib/request";

/** Requisições de exemplo da documentação, uma por operação (e variações de corpo). */
export const requests = {
  health: { method: "GET", path: "/health", auth: "none" },
  token: { method: "POST", path: "/oauth/token", auth: "basic", form: [["grant_type", "client_credentials"]] },
  tokenWithScope: {
    method: "POST",
    path: "/oauth/token",
    auth: "basic",
    form: [
      ["grant_type", "client_credentials"],
      ["scope", "balance:read statements:read pix:read pix:write webhooks:manage"],
    ],
  },
  balance: { method: "GET", path: "/v1/balance", auth: "bearer" },
  med: { method: "GET", path: "/v1/med", auth: "bearer" },
  statements: { method: "GET", path: "/v1/statements", auth: "bearer" },
  statementsRange: {
    method: "GET",
    path: "/v1/statements",
    auth: "bearer",
    query: [
      ["from", "2026-11-01"],
      ["to", "2026-11-30"],
    ],
  },
  pixKeys: { method: "GET", path: "/v1/pix/keys", auth: "bearer" },
  pixKeyCreate: { method: "POST", path: "/v1/pix/keys", auth: "bearer", comment: "Sem corpo. Cada chamada pode criar uma nova chave." },
  pixKeyDelete: {
    method: "DELETE",
    path: "/v1/pix/keys/4e7b2f8d-61a9-4c53-bd20-793fbc2cd48a",
    auth: "bearer",
    comment: "Troque o UUID do exemplo pela chave aleatória da própria conta.",
  },
  qrStatic: { method: "POST", path: "/v1/pix/qr-codes", auth: "bearer", json: "{}" },
  qrDynamic: { method: "POST", path: "/v1/pix/qr-codes", auth: "bearer", json: '{"amount":10.00}' },
  pixLimits: { method: "GET", path: "/v1/pix/limits", auth: "bearer" },
  intentKey: {
    method: "POST",
    path: "/v1/pix/intents",
    auth: "bearer",
    json: '{"amount":2.0,"key":"<chave Pix verificada>","keyType":"EMAIL"}',
  },
  intentCopyPaste: {
    method: "POST",
    path: "/v1/pix/intents",
    auth: "bearer",
    json: '{"amount":2.0,"copyPaste":"<codigo Pix completo e verificado>"}',
  },
  confirm: {
    method: "POST",
    path: "/v1/pix/intents/{{INTENT_ID}}/confirm",
    auth: "bearer",
    headers: [["Idempotency-Key", "{{IDEMPOTENCY_KEY}}"]],
    comment: "Execute somente depois da revisão e autorização do pagamento.",
  },
  transfer: { method: "GET", path: "/v1/pix/transfers/{{INTENT_ID}}", auth: "bearer" },
  webhookGet: { method: "GET", path: "/v1/webhook", auth: "bearer" },
  webhookPut: {
    method: "PUT",
    path: "/v1/webhook",
    auth: "bearer",
    json: '{"url":"https://<seu-dominio>/webhooks/lpag"}',
  },
  webhookDelete: { method: "DELETE", path: "/v1/webhook", auth: "bearer" },
} satisfies Record<string, ApiRequest>;
