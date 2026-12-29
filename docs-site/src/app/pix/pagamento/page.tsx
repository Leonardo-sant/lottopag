import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { CodeBlock } from "@docs/components/code-block";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { Endpoint } from "@docs/components/endpoint";
import { RequestExample } from "@docs/components/request-example";
import { IdempotencyTool } from "@docs/components/tools";
import { requests } from "@docs/content/requests";
import { C, List, Section, Sub } from "@docs/components/section";
import type { SeqStep } from "@docs/content/flow";

export const metadata: Metadata = {
  title: "Pagamento Pix",
  description: "Preparar, revisar, consultar limites, confirmar e acompanhar transferências Pix na API Lottopag.",
};

const steps: SeqStep[] = [
  { from: "app", to: "api", kind: "request", method: "POST", label: "/v1/pix/intents", note: "chave Pix ou copia e cola", anchor: "preparar-chave",
    detail: "Sua aplicação prepara a intenção com o valor e o destino: chave Pix (key e keyType) ou código copia e cola. Nenhum dinheiro sai nesta etapa.",
  },
  { from: "api", to: "app", kind: "response", label: "READY · recipient · expiresAt", note: "nenhum dinheiro enviado", anchor: "preparar-copia-e-cola",
    detail: "A API devolve o id da intenção (o intent_id), status READY, recipient e expiresAt para revisão.",
  },
  { from: "app", to: "app", kind: "action", label: "Revisar destinatário, valor e expiresAt", anchor: "revisar",
    detail: "Antes de confirmar, confira quem recebe, o valor e se expiresAt ainda não passou. READY não é autorização para pagar.",
  },
  { from: "app", to: "api", kind: "request", method: "GET", label: "/v1/pix/limits", note: "pix:read", anchor: "limites",
    detail: "Consulte os limites antes de confirmar: teto por transferência, quanto resta no dia e os limites diurno e noturno da conta.",
  },
  { from: "api", to: "app", kind: "response", label: "maxPerTransfer · dailyRemaining", anchor: "limites",
    detail: "A API devolve os tetos da integração, o consumo do dia e os limites da conta, em reais.",
  },
  { from: "app", to: "api", kind: "request", method: "POST", label: "/v1/pix/intents/{id}/confirm", note: "Idempotency-Key", anchor: "confirmar",
    detail: "A confirmação efetiva a transferência. Vai com o intent_id no caminho e uma Idempotency-Key estável para este pagamento.",
  },
  { from: "api", to: "app", kind: "response", label: "202 · PROCESSING", note: "resultado não final", anchor: "confirmar",
    detail: "A API aceita com HTTP 202 e status PROCESSING, um resultado não final. Se a resposta se perder, consulte antes de repetir.",
  },
  { from: "api", to: "hook", kind: "request", label: "pix.transfer.status_changed", note: "notificação assinada", href: "/webhooks/#assinatura",
    detail: "Quando o status muda, a API notifica o seu webhook com o evento pix.transfer.status_changed, assinado com HMAC-SHA256.",
  },
  { from: "app", to: "api", kind: "request", method: "GET", label: "/v1/pix/transfers/{id}", note: "pix:read", anchor: "status",
    detail: "A consulta pelo mesmo intent_id mostra o estado atual. Use quando a notificação atrasar ou o resultado estiver incerto.",
  },
  { from: "api", to: "app", kind: "response", label: "COMPLETED ou REJECTED", note: "estado terminal", anchor: "status",
    detail: "COMPLETED e REJECTED são terminais. Registre o desfecho e o providerTransactionId, quando houver, e concilie.",
  },
];

export default function Pagamento() {
  return (
    <DocPage
      href="/pix/pagamento/"
      title="Pagamento Pix"
      lead={
        <p>
          O pagamento acontece em duas etapas. Preparar uma intenção devolve os dados para revisão e não envia dinheiro;
          a confirmação é a etapa que efetiva a transferência. Depois, acompanhe o status pela consulta e pelo webhook.
        </p>
      }
      flow={{
        lanes: ["app", "api", "hook"],
        steps,
        caption: "Sequência de pagamento Pix: preparar, revisar, consultar limites, confirmar, notificar e consultar.",
      }}
      outline={[
        { anchor: "ciclo", label: "Estados do pagamento" },
        { anchor: "preparar-chave", label: "Preparar por chave Pix" },
        { anchor: "preparar-copia-e-cola", label: "Preparar por copia e cola" },
        { anchor: "revisar", label: "Revisar antes de confirmar" },
        { anchor: "limites", label: "Consultar limites Pix" },
        { anchor: "confirmar", label: "Confirmar a intenção" },
        { anchor: "idempotencia", label: "Idempotency-Key" },
        { anchor: "status", label: "Consultar a transferência" },
        { anchor: "conciliacao", label: "Conciliação" },
      ]}
    >
      <Section id="ciclo" title="Estados do pagamento">
        <DocTable
          columns={["Fase", "Estado", "O que fazer"]}
          rows={[
            ["Intenção preparada", <><C>READY</C>, com <C>recipient</C> e <C>expiresAt</C></>, "Validar destinatário, valor e validade antes de confirmar."],
            ["Confirmação aceita", <>HTTP <C>202</C> com <C>PROCESSING</C></>, "Continuar acompanhando. O pagamento ainda não está concluído."],
            ["Em andamento", <C key="p">PROCESSING</C>, "Consultar a transferência e receber atualizações pelo webhook."],
            ["Finalizado", <><C>COMPLETED</C> ou <C>REJECTED</C></>, "Registrar o desfecho e conciliar."],
          ]}
        />
        <Sub>Um identificador do início ao fim</Sub>
        <p>
          O <C>id</C> devolvido na preparação é o <C>intent_id</C>. O mesmo UUID vai no caminho da confirmação e, depois de
          confirmada, na consulta da transferência. Uma intenção não confirmada ainda não é uma transferência.
        </p>
      </Section>

      <Endpoint
        id="preparar-chave"
        method="POST"
        path="/v1/pix/intents"
        title="Preparar por chave Pix"
        auth="Bearer"
        scope="pix:write"
        effect="prepares"
      >
        <CodeBlock
          lang="json"
          title="Corpo"
          code={`{
  "amount": 2.0,
  "key": "replace-with-real-pix-key",
  "keyType": "EMAIL"
}`}
        />
        <DocTable
          columns={["Campo", "Uso"]}
          code
          rows={[
            ["amount", "Valor do pagamento, como número JSON."],
            ["key", "Chave Pix de destino. O valor do exemplo é um marcador, não um destinatário de teste."],
            ["keyType", <>Opcional. Tipo da chave, por exemplo <C>EMAIL</C>. Informar o tipo evita ambiguidade entre CPF e telefone. Veja os <Link href="/faq/#tipos-de-chave">formatos de chave</Link>.</>],
          ]}
        />
        <RequestExample title="Requisição" request={requests.intentKey} />
        <Sub>Resposta</Sub>
        <p>
          Traz <C>id</C>, <C>amount</C>, <C>currency</C>, <C>expiresAt</C>, <C>status</C> igual a <C>READY</C> e{" "}
          <C>recipient</C>. Salve o <C>id</C> como <C>INTENT_ID</C> e mostre os dados retornados para revisão.
        </p>
        <p className="text-[0.9375rem] !text-ink-muted">
          A preparação não movimenta dinheiro: o efeito real acontece só na confirmação.
        </p>
      </Endpoint>

      <Endpoint
        id="preparar-copia-e-cola"
        method="POST"
        path="/v1/pix/intents"
        title="Preparar por copia e cola"
        auth="Bearer"
        scope="pix:write"
        effect="prepares"
      >
        <p>
          Mesma rota, com o código Pix copia e cola no lugar de <C>key</C> e <C>keyType</C>.
        </p>
        <CodeBlock
          lang="json"
          title="Corpo"
          code={`{
  "amount": 2.0,
  "copyPaste": "replace-with-pix-copy-paste-code"
}`}
        />
        <DocTable
          columns={["Campo", "Uso"]}
          code
          rows={[
            ["amount", "Valor informado na preparação."],
            ["copyPaste", "Código Pix completo."],
            ["key / keyType", <>Não envie junto com <C>copyPaste</C>.</>],
          ]}
        />
        <RequestExample title="Requisição" request={requests.intentCopyPaste} />
        <Callout tone="warning" title="Uma forma de destino por requisição">
          <p>
            Escolha chave Pix ou copia e cola. Não envie <C>key</C>, <C>keyType</C> e <C>copyPaste</C> juntos para tentar um
            fallback. Revise o valor retornado: não presuma que o <C>amount</C> enviado prevalece sobre um valor embutido no
            código.
          </p>
        </Callout>
      </Endpoint>

      <Section id="revisar" title="Revisar antes de confirmar">
        <List
          items={[
            <>Compare o <C>recipient</C> retornado com quem deveria receber.</>,
            <>Confira <C>amount</C> e <C>currency</C>; não reaproveite valores de uma intenção anterior.</>,
            <>Confirme que <C>expiresAt</C> ainda não passou.</>,
            <>
              Confira em <a href="#limites">GET /v1/pix/limits</a> se o valor cabe no teto por transferência e no que resta
              do dia.
            </>,
          ]}
        />
        <Callout tone="money" title="Não confirme automaticamente">
          <p>
            <C>READY</C> não é autorização para pagar. A revisão do destinatário e do valor faz parte do fluxo; automatize a
            confirmação só com uma regra de aprovação explícita do seu negócio.
          </p>
        </Callout>
      </Section>

      <Endpoint
        id="limites"
        method="GET"
        path="/v1/pix/limits"
        title="Consultar limites Pix"
        auth="Bearer"
        scope="pix:read"
        effect="read"
      >
        <p>
          Consulta os tetos da integração e os limites Pix da conta vinculada ao token. Sem corpo e sem parâmetros. Chame a
          partir de um IP autorizado, antes de confirmar um pagamento.
        </p>
        <RequestExample request={requests.pixLimits} />
        <CodeBlock
          lang="json"
          title="Resposta · 200 · valores fictícios"
          code={`{
  "currency": "BRL",
  "maxPerTransfer": 5000,
  "dailyLimit": 10000,
  "dailyUsed": 2500,
  "dailyRemaining": 7500,
  "dailyResetsAt": "2026-12-17T03:00:00Z",
  "accountLimits": {
    "daytime": 5000,
    "nighttime": 1000,
    "sameHolder": null
  }
}`}
        />
        <Sub>Campos da resposta</Sub>
        <DocTable
          columns={["Campo", "Interpretação"]}
          rows={[
            [<C key="m">maxPerTransfer</C>, "Teto por transferência na integração, em reais."],
            [<><C>dailyLimit</C> e <C>dailyRemaining</C></>, "Teto diário da integração e valor que ainda resta no dia, em reais."],
            [<C key="u">dailyUsed</C>, "Soma das confirmações do dia pela API, incluindo as pendentes e as recusadas depois de confirmadas."],
            [<C key="r">dailyResetsAt</C>, <>Próximo reinício da contagem, à meia-noite de <C>America/Sao_Paulo</C>, exibido em UTC.</>],
            [<C key="d">accountLimits.daytime</C>, "Limite da conta no período diurno."],
            [<C key="n">accountLimits.nighttime</C>, "Limite da conta no período noturno."],
            [<C key="s">accountLimits.sameHolder</C>, "Limite da conta para transferências de mesma titularidade."],
          ]}
        />
        <p>
          No exemplo, restam R$ 7.500,00 no dia, o teto por transferência é de R$ 5.000,00 e o limite noturno da conta é de
          R$ 1.000,00. Um campo <C>null</C> em <C>accountLimits</C> indica que o banco não informou aquele valor.
        </p>
        <p>
          Se os tetos da integração estiverem desabilitados, a API responde HTTP <C>503</C>.
        </p>
      </Endpoint>

      <Endpoint
        id="confirmar"
        method="POST"
        path="/v1/pix/intents/{intent_id}/confirm"
        title="Confirmar a intenção"
        auth="Bearer"
        scope="pix:write"
        effect="money"
      >
        <DocTable
          columns={["Entrada", "Regra"]}
          rows={[
            [<C key="i">intent_id</C>, "No caminho. UUID de uma intenção recém-preparada e revisada."],
            [<C key="a">Authorization</C>, <>Bearer <C>access_token</C>.</>],
            [<C key="k">Idempotency-Key</C>, "Obrigatório. De 1 a 128 caracteres: letras, dígitos, _, ponto, dois-pontos ou hífen."],
            ["Corpo", <>Nenhum. Não é necessário repetir <C>amount</C> ou <C>recipient</C>.</>],
          ]}
        />
        <RequestExample title="Requisição · envia dinheiro real" request={requests.confirm} />
        <Sub>Resposta assíncrona</Sub>
        <p>
          A confirmação aceita responde HTTP <C>202</C> com <C>status</C> <C>PROCESSING</C>, um resultado não final. Siga
          para a <a href="#status">consulta da transferência</a> ou aguarde o{" "}
          <Link href="/webhooks/">webhook</Link>.
        </p>
        <CodeBlock
          lang="json"
          title="Resposta · exemplo parcial"
          code={`{
  "status": "PROCESSING"
}`}
        />
        <Callout tone="warning" title="Timeout ou resposta perdida">
          <p>
            O pagamento pode ter sido aceito mesmo sem resposta. Consulte a transferência e concilie. Se repetir a
            confirmação, use o mesmo <C>INTENT_ID</C> e a mesma <C>IDEMPOTENCY_KEY</C>. Nunca prepare uma nova intenção para
            substituir um resultado desconhecido: isso pode gerar dois pagamentos.
          </p>
        </Callout>
      </Endpoint>

      <Section id="idempotencia" title="Idempotency-Key">
        <p>
          A chave identifica <strong className="font-semibold">um pagamento</strong>, não uma tentativa HTTP. Gere uma chave
          por pagamento e mantenha-a estável em todas as repetições da mesma confirmação. Um novo pagamento precisa de uma
          nova chave; nunca reutilize a chave de um pagamento antigo.
        </p>
        <p>
          Antes de automatizar repetições, alinhe com a Lottopag o tempo de retenção das chaves e a resposta em caso de
          conflito.
        </p>
        <IdempotencyTool />
      </Section>

      <Endpoint
        id="status"
        method="GET"
        path="/v1/pix/transfers/{intent_id}"
        title="Consultar a transferência"
        auth="Bearer"
        scope="pix:read"
        effect="read"
      >
        <p>Use o UUID da intenção que já foi confirmada.</p>
        <RequestExample request={requests.transfer} />
        <Sub>Campos da resposta</Sub>
        <DocTable
          columns={["Campo", "Interpretação"]}
          code
          rows={[
            ["id", "Identificador da transferência."],
            ["amount / currency", "Valor e moeda da operação."],
            ["status", <><C>PROCESSING</C> é não final; <C>COMPLETED</C> e <C>REJECTED</C> são terminais.</>],
            ["providerTransactionId", "Identificador da transação no liquidante, quando disponível. Pode não vir em todos os estados."],
          ]}
        />
        <p>
          Use a consulta quando a notificação atrasar, quando a confirmação tiver resultado incerto ou para conferir o estado
          atual. Controle a frequência das consultas com backoff.
        </p>
      </Endpoint>

      <Section id="conciliacao" title="Conciliação">
        <List
          items={[
            <>Persista localmente <C>intent_id</C>, a chave de idempotência, o valor e o último estado conhecido.</>,
            <>Com <C>PROCESSING</C>, mantenha a operação pendente; não a apresente como concluída.</>,
            <>
              Com <C>COMPLETED</C> ou <C>REJECTED</C>, registre o desfecho e o <C>providerTransactionId</C> quando houver.
            </>,
            <>
              No webhook <C>pix.transfer.status_changed</C>, <C>data.id</C> é o <C>intent_id</C> e{" "}
              <C>data.idempotencyKey</C> vincula o evento ao pedido. Veja o{" "}
              <Link href="/webhooks/#pix-enviado">exemplo de Pix enviado</Link>.
            </>,
            <>
              Use <C>providerTransactionId</C> para localizar o lançamento no <Link href="/conta/#extrato">extrato</Link>. No
              primeiro <C>PROCESSING</C>, ele e os dados do beneficiário podem vir como <C>null</C>.
            </>,
            <>
              Se um <C>PROCESSING</C> chegar depois de <C>COMPLETED</C> ou <C>REJECTED</C>, preserve o estado final. Um evento
              posterior com o mesmo <C>data.id</C> e o mesmo status pode apenas completar o <C>endToEndId</C>: atualize os
              dados sem lançar o pagamento duas vezes.
            </>,
            <>
              Em <C>REJECTED</C>, o motivo vem em <C>data.rejectionReason</C>, ou <C>null</C> se o banco não informar. Veja o{" "}
              <Link href="/webhooks/#pix-recusado">exemplo de Pix recusado</Link>.
            </>,
            <>Não presuma ordem de entrega dos webhooks. Em dúvida, consulte o estado atual.</>,
            <>Não converta tempo decorrido em <C>REJECTED</C> por conta própria.</>,
          ]}
        />
      </Section>
    </DocPage>
  );
}
