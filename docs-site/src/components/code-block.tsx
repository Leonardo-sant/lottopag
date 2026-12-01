import { highlight, type Lang } from "@docs/lib/highlight";
import { CopyButton } from "./copy-button";

const defaultCaption: Record<Lang, string> = {
  bash: "Terminal",
  json: "JSON",
  js: "JavaScript",
  python: "Python",
  markdown: "Markdown",
  text: "Texto",
};

/** Painel de código carvão com realce, título e botão de copiar. */
export function CodeBlock({
  code,
  lang = "bash",
  title,
  className = "",
}: {
  code: string;
  lang?: Lang;
  title?: string;
  className?: string;
}) {
  const source = code.replace(/^\n+|\s+$/g, "");
  const tokens = highlight(source, lang);
  const caption = title ?? defaultCaption[lang];

  return (
    <figure className={`surface-dark mt-5 max-w-[760px] overflow-hidden rounded-lg bg-coal-900 ring-1 ring-coal-700 ${className}`}>
      <figcaption className="flex items-center justify-between gap-3 border-b border-rule-dark py-1.5 pr-2 pl-4">
        <span className="text-xs font-medium text-mist">{caption}</span>
        <CopyButton text={source} label={`Copiar: ${caption}`} />
      </figcaption>
      <pre className={`code-scroll overflow-x-auto px-4 py-4 text-[0.8125rem] leading-[1.7] ${lang === "markdown" ? "whitespace-pre-wrap" : ""}`}>
        <code className="font-mono">
          {tokens.map((token, index) => (
            <span key={index} className={`tok-${token.type}`}>
              {token.value}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
