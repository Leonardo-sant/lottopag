import type { Method } from "./nav";

export const laneLabels = {
  app: "Sua aplicação",
  api: "API Lottopag",
  hook: "Seu webhook",
  payer: "Pagador",
} as const;

export type LaneId = keyof typeof laneLabels;

export type SeqStep = {
  from: LaneId;
  to: LaneId;
  /** request: seta cheia · response: seta tracejada de volta · action: etapa local na raia */
  kind: "request" | "response" | "action";
  method?: Method;
  label: string;
  /** Detalhe curto sob a seta (header, corpo, estado) */
  note?: string;
  /** Âncora da seção nesta página */
  anchor?: string;
  /** Link para outra página (passo já documentado em outro fluxo) */
  href?: string;
  /** Explicação exibida quando o fluxo é reproduzido passo a passo */
  detail: string;
};
