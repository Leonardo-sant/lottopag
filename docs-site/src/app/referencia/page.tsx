import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@docs/components/doc-page";
import { MethodTag, RoutePath } from "@docs/components/method-tag";
import { C, List, Section } from "@docs/components/section";
import type { Method } from "@docs/content/nav";

export const metadata: Metadata = {
  title: "Todas as rotas",
  description: "Referência das 16 operações da API Lottopag com método, escopo e efeito.",
};

const ops: { method: Method; path: string; title: string; scope: string; effect: string; href: string }[] = [
  { method: "GET", path: "/health", title: "Verificar o gateway", scope: "público", effect: "Leitura", href: "/autenticacao/#health" },
  { method: "POST", path: "/oauth/token", title: "Emitir token de acesso", scope: "HTTP Basic", effect: "Leitura", href: "/autenticacao/#token" },
  { method: "GET", path: "/v1/pix/keys", title: "Listar chaves Pix", scope: "pix:read", effect: "Leitura", href: "/pix/recebimento/#chaves" },
  { method: "POST", path: "/v1/pix/keys", title: "Criar chave aleatória", scope: "pix:write", effect: "Cria chave", href: "/pix/recebimento/#criar-chave" },
  { method: "DELETE", path: "/v1/pix/keys/{key}", title: "Excluir chave aleatória", scope: "pix:write", effect: "Exclui chave", href: "/pix/recebimento/#excluir-chave" },
  { method: "POST", path: "/v1/pix/qr-codes", title: "Criar QR estático ou dinâmico", scope: "pix:write", effect: "Cria QR", href: "/pix/recebimento/#qr-estatico" },
  { method: "POST", path: "/v1/pix/intents", title: "Preparar pagamento Pix", scope: "pix:write", effect: "Prepara, sem enviar", href: "/pix/pagamento/#preparar-chave" },
  { method: "GET", path: "/v1/pix/limits", title: "Consultar limites Pix", scope: "pix:read", effect: "Leitura", href: "/pix/pagamento/#limites" },
  { method: "POST", path: "/v1/pix/intents/{intent_id}/confirm", title: "Confirmar a intenção", scope: "pix:write", effect: "Envia dinheiro", href: "/pix/pagamento/#confirmar" },
  { method: "GET", path: "/v1/pix/transfers/{intent_id}", title: "Consultar a transferência", scope: "pix:read", effect: "Leitura", href: "/pix/pagamento/#status" },
  { method: "GET", path: "/v1/balance", title: "Consultar o saldo", scope: "balance:read", effect: "Leitura", href: "/conta/#saldo" },
  { method: "GET", path: "/v1/statements", title: "Consultar o extrato", scope: "statements:read", effect: "Leitura", href: "/conta/#extrato" },
  { method: "GET", path: "/v1/med", title: "Consultar registros de MED", scope: "statements:read", effect: "Leitura", href: "/conta/#med" },
  { method: "GET", path: "/v1/webhook", title: "Consultar o webhook", scope: "webhooks:manage", effect: "Leitura", href: "/webhooks/#consultar" },
  { method: "PUT", path: "/v1/webhook", title: "Configurar ou substituir o webhook", scope: "webhooks:manage", effect: "Altera entregas", href: "/webhooks/#configurar" },
  { method: "DELETE", path: "/v1/webhook", title: "Excluir o webhook", scope: "webhooks:manage", effect: "Altera entregas", href: "/webhooks/#excluir" },
];

export default function Referencia() {
  return (
    <DocPage
      href="/referencia/"
      title="Todas as rotas"
      lead={
        <p>
          As dezesseis operações da API em uma lista, na ordem do ciclo de integração. Cada linha leva à documentação completa
          dentro do fluxo.
        </p>
      }
      outline={[{ anchor: "rotas", label: "Rotas" }, { anchor: "eventos", label: "Eventos" }]}
    >
      <section id="rotas" data-spy className="mt-10">
        <h2 className="sr-only">Rotas</h2>
        <ol className="max-w-[820px] border-t-2 border-ink">
          {ops.map((op, index) => (
            <li key={op.method + op.path} className="border-b border-rule">
              <Link
                href={op.href}
                data-plain
                className="group grid grid-cols-[28px_minmax(0,1fr)] gap-x-3 gap-y-1.5 py-4 transition-colors hover:bg-white sm:grid-cols-[28px_minmax(0,1fr)_150px] sm:items-center sm:px-2"
              >
                <span className="tabular text-[0.8125rem] text-ink-muted">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <MethodTag method={op.method} />
                    <span className="truncate text-[0.875rem] text-ink">
                      <RoutePath path={op.path} />
                    </span>
                  </span>
                  <span className="mt-1.5 block text-[0.9375rem] font-medium text-ink underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-brand">
                    {op.title}
                  </span>
                </span>
                <span className="col-start-2 flex flex-wrap items-center gap-2 sm:col-start-3 sm:flex-col sm:items-end sm:gap-1">
                  <code className="inline-code">{op.scope}</code>
                  <span
                    className={`text-[0.75rem] font-semibold ${op.effect === "Envia dinheiro" ? "rounded bg-ink px-1.5 py-0.5 text-brand" : "text-ink-muted"}`}
                  >
                    {op.effect}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <Section id="eventos" title="Eventos">
        <p>
          Enviados ao endpoint configurado em <C>PUT /v1/webhook</C>, assinados com HMAC-SHA256 (veja{" "}
          <Link href="/webhooks/#assinatura">Verificar a assinatura</Link>):
        </p>
        <List
          items={[
            <><C>transaction.status_changed</C>: movimentação na conta, incluindo Pix recebido. <Link href="/webhooks/#pix-recebido">Exemplo</Link>.</>,
            <><C>pix.transfer.status_changed</C>: mudança de status de um Pix enviado pela API. <Link href="/webhooks/#pix-enviado">Exemplo</Link>.</>,
            <><C>onboarding.status_changed</C>: mudança de status de um cadastro acompanhado por parceiro. <Link href="/webhooks/#onboarding">Exemplo</Link>.</>,
          ]}
        />
      </Section>
    </DocPage>
  );
}
