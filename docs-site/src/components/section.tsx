import type { ReactNode } from "react";

/** Seção da página com âncora; o título é h2 e entra no sumário lateral. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} data-spy className="mt-16">
      <h2 className="text-[1.5rem] font-semibold tracking-[-0.02em] text-ink">
        <a href={`#${id}`} data-plain className="group">
          {title}
          <span aria-hidden className="ml-2 text-mist opacity-0 transition-opacity group-hover:opacity-100">
            #
          </span>
        </a>
      </h2>
      {children}
    </section>
  );
}

/** Subtítulo dentro de uma seção. */
export function Sub({ children }: { children: ReactNode }) {
  return <h3 className="mt-9 text-[1.0625rem] font-semibold text-ink">{children}</h3>;
}

/** Lista com marcador em régua curta. */
export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="doc-list">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

/** Código em linha. */
export function C({ children }: { children: ReactNode }) {
  return <code className="inline-code">{children}</code>;
}
