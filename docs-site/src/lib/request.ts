/**
 * Modelo das requisições de exemplo e geração de código em curl, Node.js e Python.
 * Strings podem conter variáveis no formato {{NOME}}; cada linguagem decide como interpolá-las:
 * sem valor informado, viram variável de ambiente; com valor, entram literais no código.
 */

import type { Method } from "@docs/content/nav";

export type CodeLang = "curl" | "node" | "python";

export const codeLangs: { id: CodeLang; label: string }[] = [
  { id: "curl", label: "curl" },
  { id: "node", label: "Node.js" },
  { id: "python", label: "Python" },
];

export const varNames = ["BASE_URL", "CLIENT_ID", "CLIENT_SECRET", "ACCESS_TOKEN", "INTENT_ID", "IDEMPOTENCY_KEY"] as const;
export type VarName = (typeof varNames)[number];

/** Variáveis secretas: aparecem mascaradas na tela, mas vão completas para a área de transferência. */
export const secretVars: VarName[] = ["CLIENT_SECRET", "ACCESS_TOKEN"];

export type ApiRequest = {
  method: Method;
  /** Caminho, podendo conter {{INTENT_ID}} */
  path: string;
  auth: "none" | "bearer" | "basic";
  headers?: [string, string][];
  /** Corpo JSON, como texto (sem variáveis) */
  json?: string;
  /** Corpo application/x-www-form-urlencoded */
  form?: [string, string][];
  /** Query string */
  query?: [string, string][];
  /** Comentário na primeira linha */
  comment?: string;
};

type Resolve = (name: VarName) => string | null;

const TOKEN = /\{\{([A-Z_]+)\}\}/g;

function hasVars(text: string) {
  return /\{\{[A-Z_]+\}\}/.test(text);
}


/** Substitui todas as variáveis; null se alguma não tiver valor. */
function fillAll(text: string, resolve: Resolve) {
  let missing = false;
  const out = text.replace(TOKEN, (_, name: VarName) => {
    const value = resolve(name);
    if (value === null) missing = true;
    return value ?? "";
  });
  return missing ? null : out;
}

/** Reformata um JSON preservando os números como escritos (2.0 continua 2.0). */
function formatJson(text: string, indent: number | null) {
  let out = "";
  let depth = 0;
  let inString = false;
  const nl = () => (indent === null ? "" : "\n" + " ".repeat(indent * depth));
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      out += ch;
      if (ch === "\\") out += text[++i];
      else if (ch === '"') inString = false;
      continue;
    }
    if (/\s/.test(ch)) continue;
    if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === "{" || ch === "[") {
      const close = ch === "{" ? "}" : "]";
      if (text.slice(i + 1).trimStart().startsWith(close)) {
        out += ch + close;
        i = text.indexOf(close, i);
        continue;
      }
      depth++;
      out += ch + nl();
    } else if (ch === "}" || ch === "]") {
      depth--;
      out += nl() + ch;
    } else if (ch === ",") {
      out += "," + (indent === null ? "" : nl());
    } else if (ch === ":") {
      out += indent === null ? ":" : ": ";
    } else {
      out += ch;
    }
  }
  return out;
}

// ---------- curl ----------

function shellDouble(text: string, resolve: Resolve) {
  const out = text.replace(TOKEN, (_, name: VarName) => {
    const value = resolve(name);
    return value === null ? `\u0000${name}\u0001` : value.replace(/["\\$`]/g, "\\$&");
  });
  return `"${out.replace(/\u0000([A-Z_]+)\u0001/g, "$$$1")}"`;
}

function shellSingle(text: string) {
  return `'${text.replace(/'/g, `'\\''`)}'`;
}

function shellArg(text: string, resolve: Resolve) {
  return hasVars(text) ? shellDouble(text, resolve) : shellSingle(text);
}

function curl(req: ApiRequest, resolve: Resolve) {
  const url = `{{BASE_URL}}${req.path}`;
  const lines: string[] = [];
  if (req.query?.length) {
    lines.push(`curl --get ${shellDouble(url, resolve)}`);
  } else {
    lines.push(`curl --request ${req.method} ${shellDouble(url, resolve)}`);
  }
  if (req.auth === "basic") lines.push(`--user ${shellDouble("{{CLIENT_ID}}:{{CLIENT_SECRET}}", resolve)}`);
  if (req.auth === "bearer") lines.push(`--header ${shellDouble("Authorization: Bearer {{ACCESS_TOKEN}}", resolve)}`);
  for (const [name, value] of req.headers ?? []) lines.push(`--header ${shellArg(`${name}: ${value}`, resolve)}`);
  if (req.form) {
    lines.push(`--header 'Content-Type: application/x-www-form-urlencoded'`);
    for (const [key, value] of req.form) lines.push(`--data-urlencode ${shellSingle(`${key}=${value}`)}`);
  }
  if (req.json !== undefined) {
    lines.push(`--header 'Content-Type: application/json'`);
    lines.push(`--data-raw ${shellSingle(formatJson(req.json, null))}`);
  }
  for (const [key, value] of req.query ?? []) lines.push(`--data-urlencode ${shellSingle(`${key}=${value}`)}`);
  const body = lines.map((line, index) => (index === 0 ? line : `  ${line}`)).join(" \\\n");
  return req.comment ? `# ${req.comment}\n${body}` : body;
}

// ---------- Node.js (fetch, Node 18+) ----------

function jsTemplate(text: string, resolve: Resolve, forceTemplate = false) {
  const filled = forceTemplate ? null : fillAll(text, resolve);
  if (filled !== null) return `'${filled.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  if (!hasVars(text)) return `'${text.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  const esc = (part: string) => part.replace(/[`\\]/g, "\\$&").replace(/\$\{/g, "\\${");
  const parts = text.split(/\{\{([A-Z_]+)\}\}/);
  const out = parts
    .map((part, index) => {
      if (index % 2 === 0) return esc(part);
      const value = resolve(part as VarName);
      return value === null ? `\${process.env.${part}}` : esc(value);
    })
    .join("");
  return `\`${out}\``;
}

function node(req: ApiRequest, resolve: Resolve) {
  const headers: string[] = [];
  if (req.auth === "bearer") headers.push(`Authorization: ${jsTemplate("Bearer {{ACCESS_TOKEN}}", resolve)}`);
  if (req.auth === "basic") {
    headers.push(
      `Authorization: 'Basic ' + Buffer.from(${jsTemplate("{{CLIENT_ID}}:{{CLIENT_SECRET}}", resolve)}).toString('base64')`,
    );
  }
  for (const [name, value] of req.headers ?? []) headers.push(`'${name}': ${jsTemplate(value, resolve)}`);
  if (req.form) headers.push(`'Content-Type': 'application/x-www-form-urlencoded'`);
  if (req.json !== undefined) headers.push(`'Content-Type': 'application/json'`);

  const lines: string[] = ["// Node.js 18+, em módulo ESM (.mjs) por causa do await no topo"];
  if (req.comment) lines.push(`// ${req.comment}`);
  let urlExpr = jsTemplate(`{{BASE_URL}}${req.path}`, resolve, Boolean(req.query?.length));
  if (req.query?.length) {
    lines.push(`const params = new URLSearchParams({ ${req.query.map(([k, v]) => `${k}: '${v}'`).join(", ")} });`);
    urlExpr = urlExpr.replace(/`$/, "?${params}`");
  }
  lines.push(`const res = await fetch(${urlExpr}, {`);
  lines.push(`  method: '${req.method}',`);
  if (headers.length) {
    lines.push(`  headers: {`);
    for (const header of headers) lines.push(`    ${header},`);
    lines.push(`  },`);
  }
  if (req.form) {
    lines.push(`  body: new URLSearchParams({ ${req.form.map(([k, v]) => `${k}: '${v}'`).join(", ")} }),`);
  }
  if (req.json !== undefined) {
    // Corpo literal, idêntico ao do curl (JSON.stringify trocaria 2.0 por 2).
    lines.push(`  body: '${formatJson(req.json, null).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}',`);
  }
  lines.push(`});`);
  lines.push(
    req.method === "DELETE"
      ? `console.log(res.status); // 204 em caso de sucesso, sem corpo`
      : `console.log(res.status, await res.text());`,
  );
  return lines.join("\n");
}

// ---------- Python (requests) ----------

function pyString(text: string, resolve: Resolve) {
  const esc = (part: string) => part.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const filled = fillAll(text, resolve);
  if (filled !== null) return `"${esc(filled)}"`;
  const single = /^\{\{([A-Z_]+)\}\}$/.exec(text);
  if (single) return `os.environ["${single[1]}"]`;
  // split com grupo de captura: posições ímpares são nomes de variáveis
  const parts = text.split(/\{\{([A-Z_]+)\}\}/);
  const out = parts
    .map((part, index) => {
      if (index % 2 === 0) return esc(part).replace(/[{}]/g, (m) => m + m);
      const value = resolve(part as VarName);
      return value === null ? `{os.environ['${part}']}` : esc(value).replace(/[{}]/g, (m) => m + m);
    })
    .join("");
  return `f"${out}"`;
}

function pyLiteral(value: unknown, indent = 0): string {
  const pad = "    ".repeat(indent + 1);
  const end = "    ".repeat(indent);
  if (value === null) return "None";
  if (value === true) return "True";
  if (value === false) return "False";
  if (typeof value === "number") return Number.isInteger(value) ? `${value}.0` : String(value);
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => pyLiteral(item, indent)).join(", ")}]`;
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) return "{}";
  return `{\n${entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${pyLiteral(v, indent + 1)},`).join("\n")}\n${end}}`;
}

function python(req: ApiRequest, resolve: Resolve) {
  const usesEnv = [`{{BASE_URL}}${req.path}`, ...(req.headers ?? []).map(([, v]) => v), req.auth === "bearer" ? "{{ACCESS_TOKEN}}" : "", req.auth === "basic" ? "{{CLIENT_ID}}{{CLIENT_SECRET}}" : ""]
    .join(" ")
    .match(TOKEN)
    ?.some((token) => resolve(token.slice(2, -2) as VarName) === null);

  const headers: string[] = [];
  if (req.auth === "bearer") headers.push(`"Authorization": ${pyString("Bearer {{ACCESS_TOKEN}}", resolve)}`);
  for (const [name, value] of req.headers ?? []) headers.push(`"${name}": ${pyString(value, resolve)}`);

  const lines: string[] = [];
  if (req.comment) lines.push(`# ${req.comment}`);
  lines.push(usesEnv ? "import os\nimport requests" : "import requests");
  lines.push("");
  const args: string[] = [`    ${pyString(`{{BASE_URL}}${req.path}`, resolve)},`];
  if (req.auth === "basic") {
    args.push(`    auth=(${pyString("{{CLIENT_ID}}", resolve)}, ${pyString("{{CLIENT_SECRET}}", resolve)}),`);
  }
  if (headers.length) args.push(`    headers={${headers.join(", ")}},`);
  if (req.query?.length) args.push(`    params={${req.query.map(([k, v]) => `"${k}": "${v}"`).join(", ")}},`);
  if (req.form) args.push(`    data={${req.form.map(([k, v]) => `"${k}": "${v}"`).join(", ")}},`);
  if (req.json !== undefined) args.push(`    json=${pyLiteral(JSON.parse(req.json), 1)},`);
  args.push(`    timeout=30,`);
  lines.push(`r = requests.${req.method.toLowerCase()}(\n${args.join("\n")}\n)`);
  lines.push(req.method === "DELETE" ? "print(r.status_code)  # 204 em caso de sucesso, sem corpo" : "print(r.status_code, r.text)");
  return lines.join("\n");
}

export function renderRequest(req: ApiRequest, lang: CodeLang, resolve: Resolve) {
  if (lang === "node") return node(req, resolve);
  if (lang === "python") return python(req, resolve);
  return curl(req, resolve);
}
