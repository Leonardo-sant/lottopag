/**
 * Realce de sintaxe mínimo, feito no build (sem dependência externa).
 * Cobre apenas o que os exemplos da documentação usam: shell (curl), JSON e JavaScript.
 */

export type Lang = "bash" | "json" | "js" | "python" | "markdown" | "text";

export type Token = { type: string; value: string };

const patterns: Record<Exclude<Lang, "text">, { re: RegExp; types: string[] }> = {
  bash: {
    re: /(^\s*#.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\$[A-Z_][A-Z0-9_]*)|((?<=\s)--?[a-zA-Z][\w-]*)|\b(curl|export)\b/gm,
    types: ["comment", "string", "var", "flag", "keyword"],
  },
  json: {
    re: /("(?:[^"\\]|\\.)*")(?=\s*:)|("(?:[^"\\]|\\.)*")|(-?\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g,
    types: ["key", "string", "number", "keyword"],
  },
  js: {
    re: /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\/\^[^\n]*?\$\/)|\b(import|from|function|return|const|if|new|true|false)\b|(\b\d+\b)/gm,
    types: ["comment", "string", "string", "keyword", "number"],
  },
  python: {
    re: /(#.*$)|(f?"(?:[^"\\]|\\.)*"|f?'(?:[^'\\]|\\.)*')|\b(import|from|def|return|if|not|and|or|True|False|None|print|with|as)\b|(\b\d+(?:\.\d+)?\b)/gm,
    types: ["comment", "string", "keyword", "number"],
  },
  markdown: {
    re: /(^#{1,6} .*$)|(`[^`\n]+`)|(^\s*[-*] )|(\*\*[^*\n]+\*\*)/gm,
    types: ["keyword", "string", "flag", "key"],
  },
};

export function highlight(code: string, lang: Lang): Token[] {
  if (lang === "text") return [{ type: "plain", value: code }];
  const { re, types } = patterns[lang];
  const tokens: Token[] = [];
  let last = 0;
  re.lastIndex = 0;
  for (const match of code.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ type: "plain", value: code.slice(last, index) });
    const group = match.slice(1).findIndex((value) => value !== undefined);
    tokens.push({ type: types[group] ?? "plain", value: match[0] });
    last = index + match[0].length;
  }
  if (last < code.length) tokens.push({ type: "plain", value: code.slice(last) });
  return tokens;
}
