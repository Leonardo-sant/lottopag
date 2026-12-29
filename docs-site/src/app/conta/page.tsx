import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { CodeBlock } from "@docs/components/code-block";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { Endpoint } from "@docs/components/endpoint";
import { RequestExample } from "@docs/components/request-example";
import { StatementRangeTool } from "@docs/components/tools";
import { requests } from "@docs/content/requests";
import { C, List, Section, Sub } from "@docs/components/section";
import type { SeqStep } from "@docs/content/flow";

export const metadata: Metadata = {
  title: "Saldo, extrato e MED",
  description: "Consultar o saldo detalhado, o extrato e os registros de MED da conta vinculada à credencial na API Lottopag.",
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
    from: "api", to: "app", kind: "response", label: "availableBalance · blockedBalance · blockedByMed", anchor: "saldo",
    detail: "A resposta traz amount e currency (BRL), mais o saldo disponível, o bloqueado e o bloqueado por MED quando o liquidante os informa.",
  },
  {
    from: "app", to: "api", kind: "request", method: "GET", label: "/v1/statements", note: "from · to (opcionais)", anchor: "extrato",
    detail: "Consulta de extrato. from e to são opcionais, em YYYY-MM-DD, com no máximo 31 dias e data final não futura.",
  },
  {
    from: "api", to: "app", kind: "response", label: "lançamentos · possiblyTruncated", note: "até 20 itens", anchor: "completude",
    detail: "Cada consulta retorna até 20 itens. possiblyTruncated indica que pode haver mais lançamentos no período.",
  },
  {
    from: "app", to: "api", kind: "request", method: "GET", label: "/v1/med", note: "statements:read", anchor: "med",
    detail: "Lista os registros de MED (Mecanismo Especial de Devolução do Pix) da conta. Somente leitura.",
  },
];

export default function Conta() {
  return (
    <DocPage
      href="/conta/"
      title="Saldo, extrato e MED"
      lead={
        <p>
          Consulte o saldo, os lançamentos e os registros de MED da conta associada à integração. Não há parâmetro de conta:
          as rotas sempre respondem pela conta vinculada à credencial que emitiu o token.
        </p>
      }
      flow={{ lanes: ["app", "api"], steps, caption: "Sequência de consulta: token, saldo, extrato e MED." }}
      outline={[
        { anchor: "saldo", label: "Consultar o saldo" },
        { anchor: "extrato", label: "Consultar o extrato" },
        { anchor: "completude", label: "Extrato truncado" },
        { anchor: "med", label: "Consultar registros de MED" },
        { anchor: "homologar", label: "Valide em homologação" },
      ]}
    >
      <Endpoint id="saldo" method="GET" path="/v1/balance" title="Consultar o saldo" auth="Bearer" scope="balance:read" effect="read">
        <p>
          Sem query string e sem corpo. Não há <C>accountId</C>: a credencial identifica a conta. Exige o escopo{" "}
          <C>balance:read</C> e um IP autorizado.
        </p>
        <RequestExample request={requests.balance} />
        <CodeBlock
          lang="json"
          title="Resposta · 200 · valores fictícios"
          code={`{
  "amount": 100.00,
  "currency": "BRL",
  "availableBalance": 100.00,
  "blockedBalance": 20.00,
  "blockedByMed": 5.00
}`}
        />
        <Sub>Campos da resposta</Sub>
        <DocTable
          columns={["Campo", "Descrição"]}
          code
          rows={[
            ["amount", "Campo de compatibilidade. Representa o saldo disponível quando o liquidante não distingue outro tipo de saldo."],
            ["currency", <>Moeda do saldo, normalmente <C>BRL</C>.</>],
            ["availableBalance", <>Saldo disponível informado pelo liquidante. <C>null</C> quando não enviado.</>],
            ["blockedBalance", "Saldo bloqueado geral informado pelo liquidante. Não inclui automaticamente o MED."],
            ["blockedByMed", <>Valor bloqueado por <a href="#med">MED</a>, somente quando informado pelo liquidante.</>],
          ]}
        />
        <Callout title="Campos ausentes ficam null">
          <p>
            A API não calcula saldos que o liquidante não enviou: o campo ausente vem <C>null</C>. O <C>amount</C> continua
            na resposta para manter a compatibilidade com integrações existentes.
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

      <Endpoint
        id="med"
        method="GET"
        path="/v1/med"
        title="Consultar registros de MED"
        auth="Bearer"
        scope="statements:read"
        effect="read"
      >
        <p>
          Lista os registros de MED (Mecanismo Especial de Devolução do Pix) gravados para a conta vinculada ao token. É
          somente leitura: não cria, aprova nem encerra um MED. Exige um IP autorizado.
        </p>
        <RequestExample request={requests.med} />
        <CodeBlock
          lang="json"
          title="Resposta · 200 · valores fictícios"
          code={`[
  {
    "id": "TX-MED-001",
    "status": "COMPLETED",
    "amount": 250.00,
    "occurredAt": "2026-12-20T14:30:00",
    "reason": "Suspeita de fraude",
    "reference": "PEDIDO-123",
    "payerTaxNumber": "12345678901",
    "payerName": "Pagador Exemplo",
    "receiverTaxNumber": "98765432100",
    "receiverName": "Recebedor Exemplo"
  }
]`}
        />
        <Sub>Regras de conciliação</Sub>
        <DocTable
          columns={["Campo", "Origem e uso"]}
          rows={[
            [<C key="r">reason</C>, <>Motivo enviado pelo liquidante, quando disponível. Sem motivo, o valor é <C>null</C>: a Lottopag não cria um motivo.</>],
            [<C key="f">reference</C>, <>Referência do liquidante ou do pedido. O <C>id</C> da transação pode servir de alternativa na conciliação.</>],
            [<><C>payer*</C> / <C>receiver*</C></>, "Dados das partes como recebidos e, quando for seguro, vinculados à conta local. Em conflito, prevalecem os dados do liquidante."],
            ["Histórico", "São listados os eventos recebidos depois que a gravação de MED foi ativada. Eventos antigos, registrados só em auditoria, não são recriados."],
          ]}
        />
        <p>
          Os eventos de MED também chegam ao webhook da conta. Veja o{" "}
          <Link href="/webhooks/#med">exemplo de MED no webhook</Link>. Prazos, valores e regras do MED estão no{" "}
          <Link href="/faq/#med">FAQ</Link>.
        </p>
      </Endpoint>

      <Section id="homologar" title="Valide em homologação">
        <List
          items={[
            <>Consulta sem datas, só com <C>from</C> e só com <C>to</C>.</>,
            <>Formato dos lançamentos, fuso das datas retornadas e onde vem <C>possiblyTruncated</C>.</>,
            <>Intervalo de exatamente 31 dias, intervalo maior e data final futura.</>,
            <>Como obter todos os movimentos de um dia com mais de 20 lançamentos.</>,
            <>Saldo com e sem <C>availableBalance</C>, <C>blockedBalance</C> e <C>blockedByMed</C> preenchidos.</>,
            <>Lista de MED vazia e com registros; conciliação de um MED com o extrato e o webhook.</>,
          ]}
        />
      </Section>
    </DocPage>
  );
}
