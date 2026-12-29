/**
 * Navegação, índice de busca e dados globais da documentação.
 * Fonte do conteúdo: guia "LPAG External Banking API", edição de 16/12/2026 e atualização de 20/12/2026.
 * Versão e data vêm do histórico de versões (versions.ts).
 */

import { faqGroups } from "./faq";
import { currentVersion } from "./versions";

export const docsMeta = {
  product: "API Lottopag",
  version: currentVersion.version,
  updated: currentVersion.date,
  baseUrl: "https://lpag-external-api.lottopag.com",
  siteUrl: "https://lottopag.com",
} as const;

export type Method = "GET" | "POST" | "PUT" | "DELETE";

export type NavEndpoint = {
  method: Method;
  path: string;
  /** Âncora da seção na página */
  anchor: string;
  label: string;
};

export type NavPage = {
  href: string;
  title: string;
  description: string;
  endpoints?: NavEndpoint[];
  /** Seções sem rota, também indexadas na busca */
  topics?: { anchor: string; label: string }[];
};

export type NavGroup = { label: string; pages: NavPage[] };

export const navGroups: NavGroup[] = [
  {
    label: "Começar",
    pages: [
      {
        href: "/",
        title: "Visão geral",
        description: "Base URL, mapa da API e a primeira chamada em três passos.",
        topics: [
          { anchor: "caminho", label: "Caminho da integração" },
          { anchor: "primeira-chamada", label: "Primeira chamada" },
          { anchor: "mapa", label: "Mapa da API" },
          { anchor: "seguranca", label: "Segurança das credenciais" },
        ],
      },
      {
        href: "/autenticacao/",
        title: "Credenciais e token",
        description: "Gerar credenciais no Internet Banking, OAuth client_credentials, escopos, validade do token e IPs autorizados.",
        endpoints: [
          { method: "GET", path: "/health", anchor: "health", label: "Verificar o gateway" },
          { method: "POST", path: "/oauth/token", anchor: "token", label: "Emitir token de acesso" },
        ],
        topics: [
          { anchor: "obter-credenciais", label: "Obter as credenciais (Internet Banking)" },
          { anchor: "requisitos", label: "Antes de começar" },
          { anchor: "variaveis", label: "Variáveis dos exemplos" },
          { anchor: "escopos", label: "Escopos" },
          { anchor: "validade", label: "Validade e renovação do token" },
          { anchor: "allowlist", label: "IPs autorizados (allowlist)" },
          { anchor: "bearer", label: "Usar o token" },
          { anchor: "insomnia", label: "Coleção Insomnia" },
        ],
      },
    ],
  },
  {
    label: "Fluxos",
    pages: [
      {
        href: "/pix/recebimento/",
        title: "Recebimento Pix",
        description: "Listar, criar e excluir chaves aleatórias e criar QR Codes estáticos e dinâmicos.",
        endpoints: [
          { method: "GET", path: "/v1/pix/keys", anchor: "chaves", label: "Listar chaves Pix" },
          { method: "POST", path: "/v1/pix/keys", anchor: "criar-chave", label: "Criar chave aleatória" },
          { method: "DELETE", path: "/v1/pix/keys/{key}", anchor: "excluir-chave", label: "Excluir chave aleatória" },
          { method: "POST", path: "/v1/pix/qr-codes", anchor: "qr-estatico", label: "Criar QR estático" },
          { method: "POST", path: "/v1/pix/qr-codes", anchor: "qr-dinamico", label: "Criar QR dinâmico" },
        ],
        topics: [
          { anchor: "modalidades", label: "QR estático e dinâmico" },
          { anchor: "erros-chaves", label: "Erros das rotas de chaves Pix" },
          { anchor: "nao-idempotente", label: "Criação de QR não idempotente" },
          { anchor: "conciliacao", label: "Conciliar recebimentos" },
        ],
      },
      {
        href: "/pix/pagamento/",
        title: "Pagamento Pix",
        description: "Preparar, revisar, consultar limites, confirmar e acompanhar uma transferência Pix.",
        endpoints: [
          { method: "POST", path: "/v1/pix/intents", anchor: "preparar-chave", label: "Preparar por chave Pix" },
          { method: "POST", path: "/v1/pix/intents", anchor: "preparar-copia-e-cola", label: "Preparar por copia e cola" },
          { method: "GET", path: "/v1/pix/limits", anchor: "limites", label: "Consultar limites Pix" },
          { method: "POST", path: "/v1/pix/intents/{intent_id}/confirm", anchor: "confirmar", label: "Confirmar a intenção" },
          { method: "GET", path: "/v1/pix/transfers/{intent_id}", anchor: "status", label: "Consultar a transferência" },
        ],
        topics: [
          { anchor: "ciclo", label: "Estados do pagamento" },
          { anchor: "revisar", label: "Revisar antes de confirmar" },
          { anchor: "idempotencia", label: "Idempotency-Key" },
          { anchor: "conciliacao", label: "Conciliação do pagamento" },
        ],
      },
      {
        href: "/conta/",
        title: "Saldo, extrato e MED",
        description: "Consultar o saldo detalhado, os lançamentos e os registros de MED da conta vinculada à credencial.",
        endpoints: [
          { method: "GET", path: "/v1/balance", anchor: "saldo", label: "Consultar o saldo" },
          { method: "GET", path: "/v1/statements", anchor: "extrato", label: "Consultar o extrato" },
          { method: "GET", path: "/v1/med", anchor: "med", label: "Consultar registros de MED" },
        ],
        topics: [{ anchor: "completude", label: "Extrato truncado (possiblyTruncated)" }],
      },
      {
        href: "/webhooks/",
        title: "Webhooks",
        description: "Eventos, configuração do endpoint, assinatura HMAC, reentregas e exemplos de payload.",
        endpoints: [
          { method: "GET", path: "/v1/webhook", anchor: "consultar", label: "Consultar a configuração" },
          { method: "PUT", path: "/v1/webhook", anchor: "configurar", label: "Configurar ou substituir" },
          { method: "DELETE", path: "/v1/webhook", anchor: "excluir", label: "Excluir a configuração" },
        ],
        topics: [
          { anchor: "sentidos", label: "Os dois sentidos do webhook" },
          { anchor: "eventos", label: "Eventos disponíveis" },
          { anchor: "assinatura", label: "Verificar a assinatura" },
          { anchor: "varias-contas", label: "Várias contas na mesma URL" },
          { anchor: "receber", label: "Confirmar, deduplicar e reentregas" },
          { anchor: "pix-recebido", label: "Exemplo: Pix recebido (transaction.status_changed)" },
          { anchor: "pix-enviado", label: "Exemplo: Pix enviado (pix.transfer.status_changed)" },
          { anchor: "pix-estornado", label: "Exemplo: estorno de Pix (REFUND)" },
          { anchor: "pix-recusado", label: "Exemplo: Pix recusado (REJECTED, rejectionReason)" },
          { anchor: "med", label: "Exemplo: MED no webhook (method MED)" },
          { anchor: "onboarding", label: "Exemplo: onboarding.status_changed" },
          { anchor: "campos", label: "Campos para conciliar eventos" },
        ],
      },
    ],
  },
  {
    label: "Operação",
    pages: [
      {
        href: "/erros/",
        title: "Respostas e erros",
        description: "Catálogo de códigos HTTP, sinais de resposta e como diagnosticar falhas.",
        topics: [
          { anchor: "codigos", label: "Códigos HTTP (400, 401, 403, 404, 409, 422, 502, 503)" },
          { anchor: "sinais", label: "Sinais de resposta" },
          { anchor: "suporte", label: "O que registrar para suporte" },
        ],
      },
      {
        href: "/retries/",
        title: "Retries e resultados incertos",
        description: "Como repetir com segurança e o que fazer quando a resposta se perde.",
        topics: [
          { anchor: "situacoes", label: "Tratamento por situação" },
          { anchor: "persistencia", label: "Persistência local sugerida" },
        ],
      },
      {
        href: "/homologacao/",
        title: "Roteiros de homologação",
        description: "Sequências de chamadas por objetivo e a matriz mínima de testes.",
        topics: [
          { anchor: "roteiros", label: "Roteiros de integração" },
          { anchor: "matriz", label: "Matriz mínima de homologação" },
        ],
      },
      {
        href: "/faq/",
        title: "FAQ: MED e operação Pix",
        description: "Prazos e valores do MED, chaves Pix inválidas, bloqueios temporários e boas práticas.",
        topics: [
          { anchor: "resumo", label: "Resumo operacional: prazos do MED" },
          ...faqGroups.flatMap((group) => group.questions.map((item) => ({ anchor: item.id, label: item.question }))),
        ],
      },
    ],
  },
  {
    label: "Ferramentas",
    pages: [
      {
        href: "/ferramentas/",
        title: "Ferramentas de teste",
        description: "Assinatura HMAC do webhook, Idempotency-Key e período do extrato, calculados no navegador.",
        topics: [
          { anchor: "assinatura", label: "Calcular assinatura HMAC do webhook" },
          { anchor: "idempotency-key", label: "Validar ou gerar Idempotency-Key" },
          { anchor: "periodo", label: "Conferir período do extrato" },
        ],
      },
      {
        href: "/ia/",
        title: "Integrar com IA",
        description: "llms.txt, Markdown por página e regras para agentes de código (Claude Code, Cursor, Copilot).",
        topics: [
          { anchor: "arquivos", label: "llms.txt e llms-full.txt" },
          { anchor: "regras", label: "AGENTS.md para agentes de código" },
        ],
      },
    ],
  },
  {
    label: "Referência",
    pages: [
      {
        href: "/referencia/",
        title: "Todas as rotas",
        description: "As 16 operações da API com método, escopo e link para o fluxo.",
      },
      {
        href: "/versoes/",
        title: "Histórico de versões",
        description: "O que mudou em cada versão da documentação e da API.",
        topics: [
          { anchor: "como-funciona", label: "Como funciona o versionamento" },
          { anchor: "v1-3", label: "Versão 1.3" },
          { anchor: "v1-2", label: "Versão 1.2" },
          { anchor: "v1-1", label: "Versão 1.1" },
          { anchor: "v1-0", label: "Versão 1.0" },
        ],
      },
    ],
  },
];

export const allPages: NavPage[] = navGroups.flatMap((group) => group.pages);

export type SearchEntry = {
  kind: "page" | "endpoint" | "topic";
  title: string;
  detail: string;
  href: string;
  method?: Method;
};

export const searchIndex: SearchEntry[] = allPages.flatMap((page) => [
  { kind: "page" as const, title: page.title, detail: page.description, href: page.href },
  ...(page.endpoints ?? []).map((endpoint) => ({
    kind: "endpoint" as const,
    title: endpoint.path,
    detail: `${endpoint.label} · ${page.title}`,
    href: `${page.href}#${endpoint.anchor}`,
    method: endpoint.method,
  })),
  ...(page.topics ?? []).map((topic) => ({
    kind: "topic" as const,
    title: topic.label,
    detail: page.title,
    href: `${page.href}#${topic.anchor}`,
  })),
]);
