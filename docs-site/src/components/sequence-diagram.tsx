"use client";

import { ArrowRight } from "lucide-react";
import { laneLabels, type LaneId, type SeqStep } from "@docs/content/flow";
import { MethodTag, RoutePath } from "./method-tag";
import { useActiveSection } from "./spy";

function stepHref(step: SeqStep) {
  return step.href ?? (step.anchor ? `#${step.anchor}` : undefined);
}

function StepLabel({ step, size = "md" }: { step: SeqStep; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      {step.method && <MethodTag method={step.method} size="sm" />}
      {step.method ? (
        <span className={`text-ink ${size === "sm" ? "text-[0.75rem]" : "text-[0.8125rem]"}`}>
          <RoutePath path={step.label} />
        </span>
      ) : (
        <span className={`font-medium text-ink ${size === "sm" ? "text-[0.8125rem]" : "text-[0.875rem]"}`}>
          {step.label}
        </span>
      )}
    </span>
  );
}

function Badge({ n, lit }: { n: number; lit: boolean }) {
  return (
    <span
      key={lit ? "lit" : "off"}
      className={`tabular relative z-10 inline-flex size-[22px] shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-semibold ring-1 transition-colors duration-300 ${
        lit ? "step-lit bg-brand text-coal-950 ring-brand" : "bg-white text-ink ring-ink/30"
      }`}
    >
      {n}
    </span>
  );
}

/**
 * Diagrama de sequência do fluxo. Cada passo leva à rota correspondente;
 * o passo da seção em leitura acende em amarelo e a seta corre no sentido da chamada.
 */
export function SequenceDiagram({ lanes, steps, caption }: { lanes: LaneId[]; steps: SeqStep[]; caption: string }) {
  const active = useActiveSection();
  const n = lanes.length;
  const center = (lane: LaneId) => ((lanes.indexOf(lane) + 0.5) / n) * 100;

  return (
    <figure className="mt-10 max-w-[820px] rounded-xl bg-white ring-1 ring-rule">
      <figcaption className="sr-only">{caption}</figcaption>

      {/* Desktop e tablet: raias com linhas de vida */}
      <div className="hidden px-3 pt-5 pb-4 sm:block">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {lanes.map((lane) => (
            <div key={lane} className="flex justify-center px-2">
              <span
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-[0.8125rem] font-semibold ${
                  lane === "api" ? "bg-coal-900 text-white" : "bg-paper text-ink ring-1 ring-inset ring-ink/15"
                }`}
              >
                {lane === "api" && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}
                {laneLabels[lane]}
              </span>
            </div>
          ))}
        </div>

        <ol className="relative mt-2">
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
            const href = stepHref(step);
            const from = center(step.from);
            const to = center(step.to);
            const left = Math.min(from, to);
            const width = Math.abs(to - from);
            const dir = to >= from ? "right" : "left";
            const lineColor = lit ? "text-brand" : step.kind === "response" ? "text-ink-muted" : "text-ink";

            const body = (
              <>
                {step.kind === "action" ? (
                  <span
                    className={`absolute top-1/2 z-10 flex -translate-y-1/2 items-center gap-2 ${
                      lanes.indexOf(step.from) === 0
                        ? "-translate-x-[11px]"
                        : lanes.indexOf(step.from) === n - 1
                          ? "flex-row-reverse -translate-x-[calc(100%-11px)]"
                          : "-translate-x-1/2"
                    }`}
                    style={{ left: `${from}%` }}
                  >
                    <Badge n={index + 1} lit={lit} />
                    <span
                      className={`rounded-md px-2.5 py-1 text-[0.8125rem] font-medium whitespace-nowrap ring-1 transition-colors duration-300 ${
                        lit ? "bg-brand-wash text-ink ring-brand" : "bg-paper text-ink ring-ink/15"
                      }`}
                    >
                      {step.label}
                    </span>
                  </span>
                ) : (
                  <>
                    <span
                      aria-hidden
                      className={`absolute top-[38px] ${lineColor} transition-colors duration-300`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    >
                      <span className="seq-line block" data-kind={step.kind} data-dir={dir} />
                      <svg
                        viewBox="0 0 8 10"
                        className={`absolute -top-[4px] h-[10px] w-2 ${dir === "right" ? "-right-px" : "-left-px rotate-180"}`}
                        fill="currentColor"
                      >
                        <path d="M0 0 L8 5 L0 10 Z" />
                      </svg>
                    </span>
                    <span
                      className="absolute top-[39px] z-10 flex -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${from}%` }}
                    >
                      <Badge n={index + 1} lit={lit} />
                    </span>
                    <span
                      className="absolute top-[16px] z-10 -translate-x-1/2 -translate-y-1/2 bg-white px-1.5"
                      style={{ left: `${left + width / 2}%` }}
                    >
                      <StepLabel step={step} />
                    </span>
                    {step.note && (
                      <span
                        className="absolute top-[52px] -translate-x-1/2 -translate-y-1/2 bg-white px-1.5 text-[0.75rem] whitespace-nowrap text-ink-muted"
                        style={{ left: `${left + width / 2}%` }}
                      >
                        {step.note}
                      </span>
                    )}
                  </>
                )}
              </>
            );

            const rowClass = `seq-row relative block h-[66px] rounded-lg transition-colors duration-200 ${
              lit ? "bg-brand-wash/60" : href ? "hover:bg-paper" : ""
            }`;

            return (
              <li key={index}>
                {href ? (
                  <a href={href} data-plain className={rowClass} data-active={lit} aria-label={`Passo ${index + 1}: ${step.label}${step.note ? `, ${step.note}` : ""}`}>
                    {body}
                  </a>
                ) : (
                  <div className={rowClass} data-active={lit}>
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Celular: a mesma sequência como lista de passos */}
      <ol className="divide-y divide-rule sm:hidden">
        {steps.map((step, index) => {
          const lit = Boolean(step.anchor && step.anchor === active);
          const href = stepHref(step);
          const inner = (
            <>
              <Badge n={index + 1} lit={lit} />
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-[0.75rem] text-ink-muted">
                  {laneLabels[step.from]}
                  {step.kind !== "action" && (
                    <>
                      <ArrowRight aria-hidden className="size-3" strokeWidth={2} />
                      {laneLabels[step.to]}
                    </>
                  )}
                </span>
                <span className="mt-1 block overflow-x-auto">
                  <StepLabel step={step} size="sm" />
                </span>
                {step.note && <span className="mt-0.5 block text-[0.75rem] text-ink-muted">{step.note}</span>}
              </span>
            </>
          );
          const cls = `flex gap-3 px-4 py-3.5 ${lit ? "bg-brand-wash/60" : ""}`;
          return (
            <li key={index}>
              {href ? (
                <a href={href} data-plain className={cls}>
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
