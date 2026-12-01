"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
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
  // Reprodução passo a passo: enquanto houver um passo escolhido, ele manda no destaque.
  const [play, setPlay] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const isLit = (step: SeqStep, index: number) =>
    play !== null ? index === play : Boolean(step.anchor && step.anchor === active);

  useEffect(() => {
    if (!running || play === null) return;
    const timer = window.setTimeout(() => {
      if (play >= steps.length - 1) setRunning(false);
      else setPlay(play + 1);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [running, play, steps.length]);

  const start = () => {
    setPlay((current) => (current === null || current >= steps.length - 1 ? 0 : current));
    setRunning(true);
  };
  const go = (delta: number) => {
    setRunning(false);
    setPlay((current) => Math.min(steps.length - 1, Math.max(0, (current ?? -1) + delta)));
  };
  const current = play !== null ? steps[play] : null;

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
            const lit = isLit(step, index);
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
                      className={`absolute top-[16px] z-10 -translate-x-1/2 -translate-y-1/2 px-1.5 transition-colors duration-200 ${lit ? "bg-brand-wash" : "bg-white group-hover:bg-paper"}`}
                      style={{ left: `${left + width / 2}%` }}
                    >
                      <StepLabel step={step} />
                    </span>
                    {step.note && (
                      <span
                        className={`absolute top-[52px] -translate-x-1/2 -translate-y-1/2 px-1.5 text-[0.75rem] whitespace-nowrap text-ink-muted transition-colors duration-200 ${lit ? "bg-brand-wash" : "bg-white group-hover:bg-paper"}`}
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
              lit ? "bg-brand-wash" : href ? "group hover:bg-paper" : ""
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
          const lit = isLit(step, index);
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
      <FlowPlayer
        total={steps.length}
        play={play}
        running={running}
        step={current}
        onStart={start}
        onPause={() => setRunning(false)}
        onStep={go}
        onReset={() => {
          setRunning(false);
          setPlay(null);
        }}
      />
    </figure>
  );
}

/** Controles de reprodução do fluxo e explicação do passo atual. */
function FlowPlayer({
  total,
  play,
  running,
  step,
  onStart,
  onPause,
  onStep,
  onReset,
}: {
  total: number;
  play: number | null;
  running: boolean;
  step: SeqStep | null;
  onStart: () => void;
  onPause: () => void;
  onStep: (delta: number) => void;
  onReset: () => void;
}) {
  const iconButton =
    "inline-flex size-9 items-center justify-center rounded-lg text-ink ring-1 ring-rule transition-colors hover:bg-paper disabled:opacity-40 disabled:hover:bg-transparent";
  return (
    <div className="border-t border-rule px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        {running ? (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-[0.875rem] font-semibold text-white hover:bg-coal-700"
          >
            <Pause aria-hidden className="size-4" strokeWidth={2.25} />
            Pausar
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-brand px-4 text-[0.875rem] font-semibold text-coal-950 hover:bg-brand-soft"
          >
            <Play aria-hidden className="size-4" strokeWidth={2.25} />
            {play === null ? "Reproduzir fluxo" : play >= total - 1 ? "Reproduzir de novo" : "Continuar"}
          </button>
        )}
        <button type="button" onClick={() => onStep(-1)} disabled={play === null || play === 0} className={iconButton} aria-label="Passo anterior">
          <ChevronLeft aria-hidden className="size-4" />
        </button>
        <button type="button" onClick={() => onStep(1)} disabled={play !== null && play >= total - 1} className={iconButton} aria-label="Próximo passo">
          <ChevronRight aria-hidden className="size-4" />
        </button>
        {play !== null && (
          <>
            <span className="tabular ml-1 text-[0.8125rem] text-ink-muted">
              Passo <span className="font-semibold text-ink">{play + 1}</span> de {total}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[0.8125rem] text-ink-muted hover:bg-paper hover:text-ink"
            >
              <RotateCcw aria-hidden className="size-3.5" strokeWidth={2} />
              Voltar à leitura
            </button>
          </>
        )}
      </div>

      <div aria-live="polite" className="mt-3 min-h-[3.25rem]">
        {step && play !== null ? (
          <div key={play} className="caption-in">
            <p className="!mt-0 flex flex-wrap items-center gap-x-1.5 text-[0.75rem] text-ink-muted">
              {laneLabels[step.from]}
              {step.kind !== "action" && (
                <>
                  <ArrowRight aria-hidden className="size-3" strokeWidth={2} />
                  {laneLabels[step.to]}
                </>
              )}
              <span aria-hidden>·</span>
              <span className={step.method ? "font-mono text-ink" : "font-medium text-ink"}>
                {step.method ? `${step.method} ${step.label}` : step.label}
              </span>
            </p>
            <p className="!mt-1 !max-w-[64ch] text-[0.9375rem] !leading-relaxed !text-ink">{step.detail}</p>
          </div>
        ) : (
          <p className="!mt-0 !max-w-none text-[0.875rem] !leading-relaxed !text-ink-muted">
            Reproduza para ver cada mensagem explicada, ou role a página: o passo da seção em leitura acende no diagrama.
          </p>
        )}
      </div>
    </div>
  );
}
