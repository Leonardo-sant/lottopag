import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[760px] px-4 py-24 sm:px-8">
      <p className="tabular font-mono text-[0.875rem] text-ink-muted">404</p>
      <h1 className="mt-3 text-[2.25rem] leading-tight font-semibold tracking-[-0.03em]">Página não encontrada</h1>
      <p className="mt-4 max-w-[60ch] text-[1.0625rem] leading-relaxed text-ink-muted">
        O endereço pode ter mudado. Use a busca (Ctrl K) ou volte ao início da documentação.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-full bg-brand px-5 font-semibold text-coal-950 transition-colors hover:bg-brand-soft"
      >
        Ir para a visão geral
      </Link>
    </div>
  );
}
