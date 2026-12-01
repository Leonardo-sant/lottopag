import type { Method } from "@docs/content/nav";

const light: Record<Method, string> = {
  GET: "bg-white text-ink ring-1 ring-inset ring-ink/25",
  POST: "bg-brand text-coal-950",
  PUT: "bg-ink text-brand",
  DELETE: "bg-ink text-white",
};

const dark: Record<Method, string> = {
  GET: "bg-white/10 text-white ring-1 ring-inset ring-white/25",
  POST: "bg-brand text-coal-950",
  PUT: "bg-white text-ink",
  DELETE: "bg-transparent text-white ring-1 ring-inset ring-white/60",
};

/** Etiqueta do método HTTP, no formato de lançamento de extrato. */
export function MethodTag({
  method,
  surface = "light",
  size = "md",
}: {
  method: Method;
  surface?: "light" | "dark";
  size?: "sm" | "md";
}) {
  const palette = surface === "dark" ? dark : light;
  const box =
    size === "sm" ? "h-[18px] min-w-[44px] px-1 text-[0.625rem]" : "h-6 min-w-[54px] px-1.5 text-[0.6875rem]";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[4px] font-mono font-semibold tracking-wide ${box} ${palette[method]}`}
    >
      {method}
    </span>
  );
}

/** Caminho da rota com os parâmetros {entre_chaves} realçados. */
export function RoutePath({ path, surface = "light" }: { path: string; surface?: "light" | "dark" }) {
  const parts = path.split(/(\{[^}]+\})/g).filter(Boolean);
  return (
    <span className="font-mono">
      {parts.map((part, index) =>
        part.startsWith("{") ? (
          <span key={index} className={surface === "dark" ? "text-brand" : "text-brand-ink"}>
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </span>
  );
}
