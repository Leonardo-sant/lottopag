import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Callout } from "@docs/components/callout";
import { RequestExample } from "@docs/components/request-example";
import { requests } from "@docs/content/requests";
import { CopyButton } from "@docs/components/copy-button";
import { DocPage } from "@docs/components/doc-page";
import { MethodTag, RoutePath } from "@docs/components/method-tag";
import { C, List, Section } from "@docs/components/section";
import { docsMeta, type Method } from "@docs/content/nav";

const route = [
  { stage: "Configurar", detail: "Credenciais e IP autorizado", href: "/autenticacao/#obter-credenciais" },
  { stage: "Autenticar", detail: "OAuth client_credentials", href: "/autenticacao/#token" },
  { stage: "Operar", detail: "Pix e consultas", href: "/pix/recebimento/" },
  { stage: "Acompanhar", detail: "Status e webhooks", href: "/webhooks/" },
];

const apiMap: { group: string; href: string; ops: { method: Method; path: string; anchor: string }[] }[] = [
  {
    group: "Conectividade e autenticação",
    href: "/autenticacao/",
    ops: [
      { method: "GET", path: "/health", anchor: "health" },
      { method: "POST", path: "/oauth/token", anchor: "token" },
    ],
  },
  {
    group: "Pix de recebimento",
    href: "/pix/recebimento/",
    ops: [
      { method: "GET", path: "/v1/pix/keys", anchor: "chaves" },
      { method: "POST", path: "/v1/pix/keys", anchor: "criar-chave" },
      { method: "DELETE", path: "/v1/pix/keys/{key}", anchor: "excluir-chave" },
      { method: "POST", path: "/v1/pix/qr-codes", anchor: "qr-estatico" },
    ],
  },
  {
    group: "Pix de pagamento",
    href: "/pix/pagamento/",
    ops: [
      { method: "POST", path: "/v1/pix/intents", anchor: "preparar-chave" },
      { method: "POST", path: "/v1/pix/intents/{intent_id}/confirm", anchor: "confirmar" },
      { method: "GET", path: "/v1/pix/transfers/{intent_id}", anchor: "status" },
    ],
  },
  {
    group: "Limites Pix",
    href: "/pix/pagamento/",
    ops: [{ method: "GET", path: "/v1/pix/limits", anchor: "limites" }],
  },
  {
    group: "Saldo, extrato e MED",
    href: "/conta/",
    ops: [
      { method: "GET", path: "/v1/balance", anchor: "saldo" },
      { method: "GET", path: "/v1/statements", anchor: "extrato" },
      { method: "GET", path: "/v1/med", anchor: "med" },
    ],
  },
  {
    group: "Webhooks",
    href: "/webhooks/",
    ops: [
      { method: "GET", path: "/v1/webhook", anchor: "consultar" },
      { method: "PUT", path: "/v1/webhook", anchor: "configurar" },
      { method: "DELETE", path: "/v1/webhook", anchor: "excluir" },
    ],
  },
];

export default function Home() {
  return (
    <DocPage
      href="/"
      title="Do primeiro token à conciliação Pix"
      lead={
        <p>
          A API externa da Lottopag dá à sua integração acesso à conta vinculada à credencial: saldo, extrato, chaves Pix,
          QR Codes, pagamentos Pix em duas etapas e notificações por webhook. Esta documentação está organizada por fluxos;
          cada um abre com o diagrama da troca de mensagens e leva a cada rota.
        </p>
      }
      outline={[
        { anchor: "base-url", label: "URL base" },
        { anchor: "caminho", label: "Caminho da integração" },
        { anchor: "primeira-chamada", label: "Primeira chamada" },
        { anchor: "mapa", label: "Mapa da API" },
        { anchor: "seguranca", label: "Segurança das credenciais" },
      ]}
    >
      <section id="base-url" data-spy className="surface-dark mt-10 max-w-[820px] rounded-xl bg-coal-900 p-5 ring-1 ring-coal-700 sm:p-6">
        <h2 className="text-[0.9375rem] font-semibold text-white">URL base</h2>
        <div className="mt-3 flex items-center gap-3 rounded-lg bg-coal-950 py-2 pr-2 pl-4 ring-1 ring-rule-dark">
          <code className="code-raw min-w-0 flex-1 font-mono text-[0.9375rem] break-all sm:break-normal sm:whitespace-nowrap text-brand [scrollbar-width:none]">
            {docsMeta.baseUrl}
          </code>
          <CopyButton text={docsMeta.baseUrl} label="Copiar URL base" />
        </div>
        <p className="!mt-3 !max-w-none text-[0.875rem] !text-mist">
          Os corpos de requisição são JSON, exceto na emissão de token, que recebe{" "}
          <span className="font-mono text-mist-strong">application/x-www-form-urlencoded</span>. As rotas <span className="font-mono text-mist-strong">/v1</span> exigem{" "}
          <span className="font-mono text-mist-strong">Authorization: Bearer</span>.
        </p>
      </section>

      <Section id="caminho" title="Caminho da integração">
        <p>Quatro etapas, nesta ordem. Cada uma leva à parte da documentação que a explica.</p>
        <ol className="mt-8 grid max-w-[820px] gap-0 sm:grid-cols-4">
          {route.map((item, index) => (
            <li key={item.stage} className="relative">
              <Link
                href={item.href}
                data-plain
                className="group flex gap-4 py-3 sm:block sm:py-0 sm:pr-4"
              >
                <span className="relative flex items-center sm:h-6">
                  <span className="tabular relative z-10 inline-flex size-6 items-center justify-center rounded-full bg-ink text-[0.75rem] font-semibold text-white transition-colors duration-200 group-hover:bg-brand group-hover:text-coal-950">
                    {index + 1}
                  </span>
                  {index < route.length - 1 && (
                    <span aria-hidden className="absolute top-3 left-6 hidden h-0.5 w-[calc(100%+1rem)] bg-ink sm:block" />
                  )}
                </span>
                <span className="block sm:mt-4">
                  <span className="flex items-center gap-1.5 font-semibold text-ink">
                    {item.stage}
                    <ArrowRight aria-hidden className="size-3.5 text-ink-muted transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:text-ink" />
                  </span>
                  <span className="mt-1 block text-[0.875rem] text-ink-muted">{item.detail}</span>
                </span>
              </Link>
              {index < route.length - 1 && (
                <span aria-hidden className="absolute top-9 -bottom-3 left-3 w-0.5 -translate-x-1/2 bg-ink sm:hidden" />
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section id="primeira-chamada" title="Primeira chamada">
        <p>
          Com <C>client_id</C> e <C>client_secret</C> gerados no Internet Banking e o IP de saída cadastrado, estes três comandos confirmam que a
          integração está de pé. Escolha curl, Node.js ou Python nas abas. Os exemplos leem as credenciais de variáveis
          de ambiente (<Link href="/autenticacao/#variaveis">Variáveis dos exemplos</Link>) ou, se preferir, dos valores
          que você informar em <strong className="font-semibold">Seus valores</strong>, no topo da página.
        </p>
        <RequestExample title="1 · O gateway responde (público, sem token)" request={requests.health} />
        <RequestExample title="2 · Emitir o token de acesso" request={requests.token} />
        <RequestExample title="3 · Consultar o saldo com o token" request={requests.balance} />
        <p>
          Copie o <C>access_token</C> da resposta do passo 2 para <C>ACCESS_TOKEN</C>, ou cole em{" "}
          <strong className="font-semibold">Seus valores</strong> para que todos os exemplos já venham preenchidos. Ele
          vale 1.800 segundos (30 minutos).
          Se o passo 2 devolver <C>401 invalid_client</C>, confira a credencial e o IP de saída na{" "}
          <Link href="/autenticacao/#allowlist">allowlist</Link>.
        </p>
      </Section>

      <Section id="mapa" title="Mapa da API">
        <p>Dezesseis operações em seis grupos. Cada rota leva à sua documentação dentro do fluxo.</p>
        <div className="mt-6 max-w-[820px] divide-y divide-rule border-t-2 border-b border-ink border-b-rule">
          {apiMap.map((group) => (
            <div key={group.group} className="grid gap-3 py-4 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6">
              <Link href={group.href} className="self-start font-semibold">
                {group.group}
              </Link>
              <ul className="space-y-2">
                {group.ops.map((op) => (
                  <li key={op.method + op.path}>
                    <Link
                      href={`${group.href}#${op.anchor}`}
                      data-plain
                      className="group inline-flex max-w-full items-center gap-2.5 text-[0.875rem] text-ink"
                    >
                      <MethodTag method={op.method} />
                      <span className="truncate underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-brand">
                        <RoutePath path={op.path} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p>
          A API opera sobre a conta já vinculada à credencial. A abertura e o vínculo da conta são feitos com a Lottopag.
          O <C>client_id</C>, o <C>client_secret</C> e os IPs autorizados são gerados por você no Internet Banking da
          Lottopag (veja <Link href="/autenticacao/#obter-credenciais">Obter as credenciais</Link>). Autenticar a
          integração não cria uma conta.
        </p>
      </Section>

      <Section id="seguranca" title="Segurança das credenciais">
        <List
          items={[
            <>
              Guarde <C>client_secret</C>, <C>access_token</C> e <C>signingSecret</C> em um gerenciador de segredos, nunca no
              código, no histórico do terminal ou em exports de ferramentas.
            </>,
            <>
              Não publique o header <C>Authorization</C> nem payloads com dados bancários e pessoais em tickets ou logs
              compartilhados.
            </>,
            <>
              Peça apenas os escopos de que a integração precisa. <C>pix:write</C> e <C>webhooks:manage</C> autorizam
              operações com efeito real.
            </>,
          ]}
        />
        <Callout tone="money" title="Uma rota envia dinheiro real">
          <p>
            <span className="font-mono text-white">POST /v1/pix/intents/{"{intent_id}"}/confirm</span> efetiva a transferência
            Pix. Ela só deve ser chamada depois da revisão do destinatário e do valor. Veja{" "}
            <Link href="/pix/pagamento/#confirmar" className="!text-white">
              Confirmar a intenção
            </Link>
            .
          </p>
        </Callout>
      </Section>
    </DocPage>
  );
}
