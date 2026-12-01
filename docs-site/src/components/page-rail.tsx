"use client";

import { laneLabels, type LaneId, type SeqStep } from "@docs/content/flow";
import { useActiveSection } from "./spy";

/** Diagrama de sequência compacto: raias, setas e passos; o passo em leitura acende em amarelo. */
function MiniSequence({ lanes, steps }: { lanes: LaneId[]; steps: SeqStep[] }) {
  const active = useActiveSection();
  const n = lanes.length;
  const center = (lane: LaneId) => ((lanes.indexOf(lane) + 0.5) / n) * 100;

  return (
    <div className="mb-8 rounded-lg bg-white px-2 pt-3 pb-2 ring-1 ring-rule">
      <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {lanes.map((lane) => (
          <span
            key={lane}
            className={`truncate px-0.5 text-center text-[0.75rem] font-semibold text-ink`}
            title={laneLabels[lane]}
          >
            {laneLabels[lane].replace("Sua ", "").replace("Seu ", "").replace("API ", "")}
          </span>
        ))}
      </div>
      <ol className="relative mt-1.5">
        {lanes.map((lane) => (
          <span
            key={lane}
            aria-hidden
            className="pointer-events-none absolute top-0 bottom-0 w-px border-l border-dashed border-mist-strong"
            style={{ left: `${center(lane)}%` }}
          />
        ))}
        {steps.map((step, index) => {
          const lit = Boolean(step.anchor && step.anchor === active);
          const from = center(step.from);
          const to = center(step.to);
          const href = step.href ?? (step.anchor ? `#${step.anchor}` : undefined);
          const dir = to >= from ? "right" : "left";
          return (
            <li key={index}>
              <a
                href={href}
                data-active={lit}
                aria-label={`Passo ${index + 1}: ${step.label}`}
                title={`${index + 1}. ${step.label}`}
                className={`seq-row relative block h-[26px] rounded transition-colors duration-200 ${lit ? "bg-brand-wash" : "hover:bg-paper"}`}
              >
                {step.kind !== "action" && (
                  <span
                    aria-hidden
                    className={`absolute top-1/2 -mt-px ${lit ? "text-brand" : step.kind === "response" ? "text-mist" : "text-ink"}`}
                    style={{ left: `${Math.min(from, to)}%`, width: `${Math.abs(to - from)}%` }}
                  >
                    <span className="seq-line block !h-[1.5px]" data-kind={step.kind} data-dir={dir} />
                    <svg
                      viewBox="0 0 8 10"
                      className={`absolute -top-[3px] h-[7px] w-1.5 ${dir === "right" ? "-right-px" : "-left-px rotate-180"}`}
                      fill="currentColor"
                    >
                      <path d="M0 0 L8 5 L0 10 Z" />
                    </svg>
                  </span>
                )}
                <span
                  className={`tabular absolute top-1/2 z-10 inline-flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[0.6875rem] font-semibold ring-1 transition-colors duration-300 ${
                    lit ? "step-lit bg-brand text-coal-950 ring-brand" : "bg-white text-ink ring-ink/40"
                  }`}
                  style={{ left: `${from}%` }}
                >
                  {index + 1}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Coluna direita (≥1280px): mini-diagrama do fluxo e sumário da página.
 * Seções ligadas a passos mostram o número do passo; a seção em leitura acende em amarelo.
 */
export function PageRail({
  outline,
  steps = [],
  lanes,
}: {
  outline: { anchor: string; label: string }[];
  steps?: SeqStep[];
  lanes?: LaneId[];
}) {
  const active = useActiveSection();
  return (
    <nav aria-label="Nesta página" className="sticky top-[calc(var(--header-h)+40px)]">
      {lanes && steps.length > 0 && <MiniSequence lanes={lanes} steps={steps} />}
      <p className="text-[0.8125rem] font-semibold text-ink">Nesta página</p>
      <ol className="mt-3 border-l border-rule">
        {outline.map((item) => {
          const numbers = steps.flatMap((step, index) => (step.anchor === item.anchor ? [index + 1] : []));
          const lit = item.anchor === active;
          return (
            <li key={item.anchor}>
              <a
                href={`#${item.anchor}`}
                aria-current={lit ? "location" : undefined}
                className={`-ml-px flex items-start gap-2.5 border-l py-1.5 pl-3.5 text-[0.8125rem] leading-snug transition-colors duration-200 ${
                  lit ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <span className="min-w-0 flex-1">{item.label}</span>
                {numbers.length > 0 && (
                  <span
                    className={`tabular shrink-0 rounded px-1 text-[0.6875rem] font-semibold transition-colors duration-200 ${
                      lit ? "bg-brand text-coal-950" : "bg-paper-2 text-ink-muted"
                    }`}
                    title={`Passo${numbers.length > 1 ? "s" : ""} ${numbers.join(" e ")} do diagrama`}
                  >
                    {numbers.join("·")}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
