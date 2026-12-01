import type { Metadata } from "next";
import { Callout } from "@docs/components/callout";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { Endpoint } from "@docs/components/endpoint";
import { RequestExample } from "@docs/components/request-example";
import { StatementRangeTool } from "@docs/components/tools";
import { requests } from "@docs/content/requests";
import { C, List, Section, Sub } from "@docs/components/section";
import type { SeqStep } from "@docs/content/flow";

export const metadata: Metadata = {
  title: "Saldo e extrato",
  description: "Consultar o saldo e o extrato da conta vinculada à credencial na API Lottopag.",
};

const steps: SeqStep[] = [
  {
    from: "app", to: "api", kind: "request", method: "POST", label: "/oauth/token", note: "token válido", href: "/autenticacao/#token",
    detail: "Antes de consultar, a integração precisa de um access_token válido, emitido com a credencial.",
  },
  {
    from: "app", to: "api", kind: "request", method: "GET", label: "/v1/balance", note: "balance:read", anchor: "saldo",
    detail: "Consulta de saldo, sem parâmetros. Responde sempre pela conta vinculada à credencial.",
  },
  {
    from: "api", to: "app", kind: "response", label: "amount · currency", anchor: "saldo",
    detail: "A resposta traz amount e currency (BRL). Confirme em homologação a escala de amount antes de exibir valores.",
  },
  {
    from: "app", to: "api", kind: "request", method: "GET", label: "/v1/statements", note: "from · to (opcionais)", anchor: "extrato",
    detail: "Consulta de extrato. from e to são opcionais, em YYYY-MM-DD, com no máximo 31 dias e data final não futura.",
  },
  {
    from: "api", to: "app", kind: "response", label: "lançamentos · possiblyTruncated", note: "até 20 itens", anchor: "completude",
    detail: "Cada consulta retorna até 20 itens. possiblyTruncated indica que pode haver mais lançamentos no período.",
  },
];

export default function Conta() {
  return (
    <DocPage
      href="/conta/"
      title="Saldo e extrato"
      lead={
        <p>
          Consulte o saldo e os lançamentos da conta associada à integração. Não há parâmetro de conta: as duas rotas sempre
          respondem pela conta vinculada à credencial que emitiu o token.
        </p>
      }
      flow={{ lanes: ["app", "api"], steps, caption: "Sequência de consulta: token, saldo e extrato." }}
      outline={[
        { anchor: "saldo", label: "Consultar o saldo" },
        { anchor: "extrato", label: "Consultar o extrato" },
        { anchor: "completude", label: "Extrato truncado" },
        { anchor: "homologar", label: "Valide em homologação" },
      ]}
    >
      <Endpoint id="saldo" method="GET" path="/v1/balance" title="Consultar o saldo" auth="Bearer" scope="balance:read" effect="read">
        <p>Sem query string e sem corpo. Responde pela conta vinculada à credencial.</p>
        <RequestExample request={requests.balance} />
        <Sub>Campos da resposta</Sub>
        <DocTable
          columns={["Campo", "Descrição"]}
          code
          rows={[
            ["amount", "Valor do saldo."],
            ["currency", <>Moeda: <C>BRL</C>.</>],
          ]}
        />
        <Callout title="Interpretação de valores">
          <p>
            Não presuma que <C>amount</C> está em centavos nem que segue o formato dos valores enviados nas rotas Pix. Fixe
            a conversão e a exibição a partir da resposta real observada em homologação.
          </p>
        </Callout>
      </Endpoint>

      <Endpoint
        id="extrato"
        method="GET"
        path="/v1/statements"
        title="Consultar o extrato"
        auth="Bearer"
        scope="statements:read"
        effect="read"
      >
        <DocTable
          columns={["Parâmetro", "Regra"]}
          code
          rows={[
            ["from", <>Opcional. Data inicial em <C>YYYY-MM-DD</C>.</>],
            ["to", <>Opcional. Data final em <C>YYYY-MM-DD</C>; não pode ser futura.</>],
          ]}
        />
        <List
          items={[
            <>O intervalo máximo é de 31 dias.</>,
            <>
              Sem datas, a consulta cobre os últimos 30 dias terminando hoje, no fuso <C>America/Sao_Paulo</C>.
            </>,
          ]}
        />
        <RequestExample title="Intervalo padrão" request={requests.statements} />
        <RequestExample title="Intervalo explícito" request={requests.statementsRange} />
        <StatementRangeTool />
      </Endpoint>

      <Section id="completude" title="Extrato truncado">
        <p>
          Cada consulta retorna <strong className="font-semibold">até 20 itens</strong>. Quando o período pode ter mais
          lançamentos que isso, a resposta sinaliza com <C>possiblyTruncated</C>. Não há paginação, cursor nem parâmetro{" "}
          <C>limit</C>.
        </p>
        <Callout tone="warning" title="Truncamento não é ausência de movimento">
          <p>
            Considere <C>possiblyTruncated</C> na conciliação. Dividir o período em janelas menores ajuda, mas não garante
            completude se uma janela ainda passar de 20 itens. Não envie <C>page</C> ou <C>cursor</C>: a rota não os aceita.
          </p>
        </Callout>
      </Section>

      <Section id="homologar" title="Valide em homologação">
        <List
          items={[
            <>Consulta sem datas, só com <C>from</C> e só com <C>to</C>.</>,
            <>Formato dos lançamentos, fuso das datas retornadas e onde vem <C>possiblyTruncated</C>.</>,
            <>Intervalo de exatamente 31 dias, intervalo maior e data final futura.</>,
            <>Como obter todos os movimentos de um dia com mais de 20 lançamentos.</>,
          ]}
        />
      </Section>
    </DocPage>
  );
}
