import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { CodeBlock } from "@docs/components/code-block";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { Endpoint } from "@docs/components/endpoint";
import { RequestExample } from "@docs/components/request-example";
import { SignatureTool } from "@docs/components/tools";
import { requests } from "@docs/content/requests";
import { C, List, Section, Sub } from "@docs/components/section";
import type { SeqStep } from "@docs/content/flow";

export const metadata: Metadata = {
  title: "Webhooks",
  description: "Configurar o webhook, eventos disponíveis, assinatura HMAC-SHA256, reentregas e exemplos de payload (Pix recebido, enviado, estornado e recusado) da API Lottopag.",
};

const steps: SeqStep[] = [
  { from: "hook", to: "hook", kind: "action", label: "Publicar endpoint HTTPS", anchor: "sentidos",
    detail: "Antes de tudo, publique um endpoint HTTPS sob o seu controle, pronto para receber e validar notificações.",
  },
  { from: "app", to: "api", kind: "request", method: "PUT", label: "/v1/webhook", note: "{ url }", anchor: "configurar",
    detail: "Sua aplicação registra a URL com PUT /v1/webhook. Reconfigurar encerra as entregas pendentes da configuração anterior.",
  },
  { from: "api", to: "app", kind: "response", label: "200 · url · signingSecret", note: "novo segredo a cada PUT", anchor: "configurar",
    detail: "A resposta HTTP 200 traz a URL, o signingSecret e updatedAt. Cada PUT gera um novo segredo: guarde-o em um gerenciador de segredos.",
  },
  { from: "api", to: "hook", kind: "request", label: "POST evento JSON", note: "X-Webhook-Timestamp · Id · Signature", anchor: "eventos",
    detail: "A cada evento (movimentação na conta, status de Pix enviado ou onboarding), a Lottopag faz um POST com JSON e os headers de timestamp, id e assinatura.",
  },
  { from: "hook", to: "hook", kind: "action", label: "Validar HMAC e deduplicar", anchor: "receber",
    detail: "O receptor valida o HMAC sobre timestamp.id.corpo_bruto e grava o X-Webhook-Id para não processar a mesma entrega duas vezes.",
  },
  { from: "hook", to: "api", kind: "response", label: "2xx", note: "aceito de forma durável", anchor: "receber",
    detail: "Aceita de forma durável, o receptor responde 2xx. Falhas de rede e respostas 408, 429 ou 5xx geram novas tentativas, até oito no total.",
  },
  { from: "app", to: "api", kind: "request", method: "DELETE", label: "/v1/webhook", note: "encerra entregas pendentes", anchor: "excluir",
    detail: "DELETE /v1/webhook exclui a configuração ativa, encerra as entregas pendentes e responde 204, sem corpo.",
  },
];

export default function Webhooks() {
  return (
    <DocPage
      href="/webhooks/"
      title="Webhooks"
      lead={
        <p>
          A Lottopag avisa sua aplicação quando há movimentação na conta (incluindo Pix recebido), quando o status de um Pix
          enviado pela API muda e quando um cadastro acompanhado avança. Você registra um endpoint HTTPS, guarda o segredo de
          assinatura e valida cada entrega antes de processá-la.
        </p>
      }
      flow={{
        lanes: ["app", "api", "hook"],
        steps,
        caption: "Sequência de webhooks: configurar, receber notificação assinada, responder 2xx e excluir.",
      }}
      outline={[
        { anchor: "sentidos", label: "Os dois sentidos" },
        { anchor: "eventos", label: "Eventos disponíveis" },
        { anchor: "consultar", label: "Consultar a configuração" },
        { anchor: "configurar", label: "Configurar ou substituir" },
        { anchor: "excluir", label: "Excluir a configuração" },
        { anchor: "assinatura", label: "Verificar a assinatura" },
        { anchor: "varias-contas", label: "Várias contas na mesma URL" },
        { anchor: "receber", label: "Confirmar e deduplicar" },
        { anchor: "pix-recebido", label: "Exemplo: Pix recebido" },
        { anchor: "pix-enviado", label: "Exemplo: Pix enviado" },
        { anchor: "pix-estornado", label: "Exemplo: estorno de Pix" },
        { anchor: "pix-recusado", label: "Exemplo: Pix recusado" },
        { anchor: "med", label: "Exemplo: MED" },
        { anchor: "onboarding", label: "Exemplo: onboarding" },
        { anchor: "campos", label: "Campos para conciliar" },
      ]}
    >
      <Section id="sentidos" title="Os dois sentidos">
        <p>
          <C>GET</C>, <C>PUT</C> e <C>DELETE /v1/webhook</C> são chamadas da sua integração para a Lottopag, com Bearer e
          escopo <C>webhooks:manage</C>. A notificação é uma chamada no sentido oposto: da Lottopag para o endpoint que você
          configurou, assinada com o <C>signingSecret</C>. O token de acesso e o segredo de assinatura têm papéis distintos.
        </p>
        <List
          items={[
            <>Cada evento chega como um <C>POST</C> com JSON (<C>Content-Type: application/json</C>) na URL registrada.</>,
            <>Para administrar a URL, use um token com o escopo <C>webhooks:manage</C>, chamando a partir de um IP autorizado.</>,
            <>As três rotas agem sobre a configuração ativa; não há seleção entre várias assinaturas.</>,
          ]}
        />
      </Section>

      <Section id="eventos" title="Eventos disponíveis">
        <DocTable
          columns={["Tipo", "Quando chega"]}
          rows={[
            [
              <C key="t">transaction.status_changed</C>,
              <>
                Movimentação identificada na conta, incluindo Pix recebido, estornos, eventos de MED e movimentações feitas
                pelo Internet Banking. Veja os exemplos de <a href="#pix-recebido">Pix recebido</a>,{" "}
                <a href="#pix-estornado">estorno</a> e <a href="#med">MED</a>.
              </>,
            ],
            [
              <C key="p">pix.transfer.status_changed</C>,
              <>
                Mudança de status de um Pix enviado pela API, notificada à conta pagadora. Veja os exemplos de{" "}
                <a href="#pix-enviado">Pix enviado</a> e de <a href="#pix-recusado">Pix recusado</a>.
              </>,
            ],
            [
              <C key="o">onboarding.status_changed</C>,
              <>
                Mudança de status de um cadastro acompanhado pela integração de um parceiro. Veja o{" "}
                <a href="#onboarding">exemplo de onboarding</a>.
              </>,
            ],
          ]}
        />
        <Sub>Estrutura comum</Sub>
        <p>
          Todo evento traz no topo <C>id</C> (a entrega, igual ao header <C>X-Webhook-Id</C>), <C>type</C>,{" "}
          <C>occurredAt</C> (horário de geração do evento, em UTC) e o objeto <C>data</C>, que muda conforme o tipo.
        </p>
      </Section>

      <Endpoint id="consultar" method="GET" path="/v1/webhook" title="Consultar a configuração" auth="Bearer" scope="webhooks:manage" effect="read">
        <p>Retorna a configuração atual. Sem parâmetros e sem corpo.</p>
        <RequestExample request={requests.webhookGet} />
        <p>
          HTTP <C>200</C> traz <C>url</C> e <C>updatedAt</C>. Sem configuração cadastrada, a resposta é HTTP <C>404</C>.
        </p>
        <CodeBlock
          lang="json"
          title="Resposta · 200"
          code={`{
  "url": "https://integrador.example/webhooks/lpag",
  "updatedAt": "2026-12-14T13:00:00Z"
}`}
        />
        <p className="text-[0.9375rem] !text-ink-muted">
          A consulta não devolve o <C>signingSecret</C>: ele só aparece na resposta do <C>PUT</C>.
        </p>
      </Endpoint>

      <Endpoint
        id="configurar"
        method="PUT"
        path="/v1/webhook"
        title="Configurar ou substituir"
        auth="Bearer"
        scope="webhooks:manage"
        effect="changes"
      >
        <CodeBlock
          lang="json"
          title="Corpo"
          code={`{
  "url": "https://example.invalid/webhooks/lpag"
}`}
        />
        <p>
          Substitua o domínio de exemplo por um endereço HTTPS sob controle da sua integração.
        </p>
        <RequestExample title="Requisição" request={requests.webhookPut} />
        <Sub>Regras da URL</Sub>
        <List
          items={[
            <>HTTPS, em domínio público, na porta 443.</>,
            <>Sem credenciais na URL, sem parâmetros de consulta e sem fragmento (<C>#</C>).</>,
            <>As entregas seguem diretamente para a URL registrada.</>,
          ]}
        />
        <Sub>Resposta e segredo</Sub>
        <p>
          HTTP <C>200</C> devolve a URL, o <C>signingSecret</C> e <C>updatedAt</C>. O segredo é exibido só nesta resposta e{" "}
          <strong className="font-semibold">cada PUT gera um novo segredo</strong>. Guarde o valor exatamente como recebido em
          um gerenciador de segredos, sem passar por logs, e disponibilize-o ao serviço receptor.
        </p>
        <CodeBlock
          lang="json"
          title="Resposta · 200 · valores fictícios"
          code={`{
  "url": "https://integrador.example/webhooks/lpag",
  "signingSecret": "segredo-ficticio-apenas-para-o-exemplo",
  "updatedAt": "2026-12-14T13:00:00Z"
}`}
        />
        <Callout tone="warning" title="Substituir interrompe entregas pendentes">
          <p>
            Reconfigurar encerra as entregas pendentes da configuração anterior. Prepare e teste o novo receptor antes do{" "}
            <C>PUT</C>. Para conferir as movimentações do período da troca, consulte o{" "}
            <Link href="/conta/#extrato">extrato</Link>; para pagamentos iniciados pela API, consulte também a{" "}
            <Link href="/pix/pagamento/#status">transferência</Link>.
          </p>
        </Callout>
      </Endpoint>

      <Endpoint
        id="excluir"
        method="DELETE"
        path="/v1/webhook"
        title="Excluir a configuração"
        auth="Bearer"
        scope="webhooks:manage"
        effect="changes"
      >
        <p>Exclui a configuração ativa e encerra as entregas pendentes associadas a ela. Sem corpo.</p>
        <RequestExample request={requests.webhookDelete} />
        <p>
          Sucesso é HTTP <C>204</C>, sem corpo: não tente ler JSON da resposta.
        </p>
        <Callout tone="warning" title="Mudança operacional real">
          <p>
            <C>PUT</C> e <C>DELETE</C> alteram a entrega em produção. Antes de executar, confirme qual integração usa a
            configuração atual e como as notificações interrompidas serão conciliadas.
          </p>
        </Callout>
      </Endpoint>

      <Section id="assinatura" title="Verificar a assinatura">
        <p>
          O callback chega com <C>Content-Type: application/json</C>. Capture o corpo original, em bytes, antes de converter
          o JSON, e use o segredo da configuração do webhook para verificar a assinatura. Cada entrega traz três headers:
        </p>
        <DocTable
          columns={["Header", "Uso"]}
          code
          rows={[
            ["X-Webhook-Id", <>Identificador da entrega. Também é o <C>id</C> no topo do JSON.</>],
            ["X-Webhook-Timestamp", "Timestamp Unix em segundos, referente à tentativa de envio."],
            ["X-Webhook-Signature", <>Prefixo <C>sha256=</C> seguido do HMAC-SHA256 em hexadecimal.</>],
          ]}
        />
        <Sub>O que entra no HMAC</Sub>
        <CodeBlock
          lang="text"
          title="Mensagem assinada"
          code={`X-Webhook-Timestamp + "." + X-Webhook-Id + "." + raw_request_body

chave:      signingSecret codificado em UTF-8
algoritmo:  HMAC-SHA256
assinatura: "sha256=" + digest hexadecimal`}
        />
        <p>
          Use os bytes originais do corpo. Não faça <C>JSON.parse</C> seguido de <C>JSON.stringify</C> antes da verificação:
          espaços, ordem de propriedades e escapes mudam os bytes e invalidam uma assinatura legítima. O segredo é texto
          UTF-8; não o decodifique como hexadecimal.
        </p>
        <Sub>Exemplo em Node.js</Sub>
        <CodeBlock
          lang="js"
          title="verify-signature.js"
          code={`import { createHmac, timingSafeEqual } from 'node:crypto';

function verifySignature(rawBody, timestamp, webhookId, signature, secret) {
  if (!Buffer.isBuffer(rawBody) || !timestamp || !webhookId) return false;
  if (!/^sha256=[0-9a-fA-F]{64}$/.test(signature || '')) return false;

  const message = Buffer.concat([
    Buffer.from(timestamp + '.' + webhookId + '.', 'utf8'),
    rawBody
  ]);
  const expected = createHmac('sha256', Buffer.from(secret, 'utf8'))
    .update(message).digest();
  const received = Buffer.from(signature.slice(7), 'hex');

  return received.length === expected.length
    && timingSafeEqual(received, expected);
}`}
        />
        <p className="text-[0.9375rem] !text-ink-muted">
          O exemplo cobre só a verificação criptográfica. Captura do corpo bruto, validação do timestamp, limite de tamanho e
          persistência ficam a cargo do framework do seu receptor.
        </p>
        <Sub>Vetor de teste</Sub>
        <p>
          Use este vetor fictício para conferir o seu cálculo local. O corpo tem exatamente dois bytes (<C>{"{}"}</C>), sem
          quebra de linha.
        </p>
        <CodeBlock
          lang="text"
          title="Vetor de teste · valores fictícios"
          code={`signingSecret = exemplo-segredo
timestamp     = 1765713600
idDaEntrega   = 11111111-1111-4111-8111-111111111111
corpoOriginal = {}

assinatura    = sha256=fe3ac46598027059830ddcbabdad63091aba9c3565f2ada6bf47291fa6ced310`}
        />
        <SignatureTool />
      </Section>

      <Section id="varias-contas" title="Várias contas na mesma URL">
        <p>
          Cada configuração de webhook tem o seu próprio segredo. Se várias contas usam a mesma URL:
        </p>
        <List
          items={[
            <>
              Nos eventos de movimentação, use <C>data.account</C> como indicação de qual segredo testar.
            </>,
            <>Em onboarding, selecione o segredo pela URL ou verifique com os segredos associados a ela.</>,
            <>Só processe os dados depois de validar a assinatura da integração correspondente.</>,
          ]}
        />
      </Section>

      <Section id="receber" title="Confirmar e deduplicar">
        <List
          items={[
            <>Capture o corpo bruto e valide a assinatura antes de interpretar o JSON.</>,
            <>
              Valide o <C>X-Webhook-Timestamp</C> com uma tolerância de relógio acordada com a Lottopag para recusar
              replays.
            </>,
            <>Grave o <C>X-Webhook-Id</C> em armazenamento com restrição de unicidade.</>,
            <>Aceite de forma durável e responda <C>2xx</C>. Uma duplicata já aceita recebe <C>2xx</C> sem repetir efeitos.</>,
            <>Processe a regra de negócio de forma idempotente.</>,
          ]}
        />
        <Sub>Reentregas</Sub>
        <DocTable
          columns={["Regra", "Comportamento"]}
          rows={[
            ["Quando há nova tentativa", <>Falhas de rede e respostas <C>408</C>, <C>429</C> ou <C>5xx</C>.</>],
            ["Quantas tentativas", "Até oito no total, com intervalo crescente."],
            ["O que se mantém", <>O <C>X-Webhook-Id</C> e o corpo são os mesmos em todas as tentativas.</>],
            ["O que muda", <>O <C>X-Webhook-Timestamp</C> e a assinatura são recalculados a cada tentativa.</>],
          ]}
        />
        <Sub>Eventos fora de ordem</Sub>
        <p>
          Trate a ordem de chegada como variável e use o identificador do recurso em <C>data.id</C> para reconciliar
          estados. Um mesmo recurso pode receber mais de um evento, cada um com o seu próprio <C>id</C> no envelope.
        </p>
        <List
          items={[
            <>
              Se um evento <C>PROCESSING</C> chegar depois de <C>COMPLETED</C> ou <C>REJECTED</C>, preserve o estado final.
            </>,
            <>
              Uma nova notificação pode apenas completar o <C>endToEndId</C> da operação. Atualize os dados pelo{" "}
              <C>data.id</C> sem lançar o mesmo pagamento duas vezes.
            </>,
            <>
              Em caso de dúvida, consulte o estado atual, como na{" "}
              <Link href="/pix/pagamento/#status">consulta de transferência</Link>.
            </>,
          ]}
        />
      </Section>

      <Section id="pix-recebido" title="Exemplo: Pix recebido">
        <p>
          Neste exemplo, <C>transaction.status_changed</C> confirma um crédito Pix na conta identificada por{" "}
          <C>data.account</C>.
        </p>
        <CodeBlock
          lang="json"
          title="transaction.status_changed · dados fictícios"
          code={`{
  "id": "581c5040-450a-38dc-9d1c-01f29af79571",
  "type": "transaction.status_changed",
  "occurredAt": "2026-12-14T13:15:00Z",
  "data": {
    "id": "TX-EXEMPLO-PIX-IN-001",
    "direction": "IN",
    "method": "PIX",
    "status": "COMPLETED",
    "amount": 150.75,
    "currency": "BRL",
    "rejectionReason": null,
    "endToEndId": "E3775353120261214131500000000001",
    "qrCodeId": "qr_demo_dynamic_001",
    "account": {
      "taxNumber": "00000000000000",
      "ispb": "37753531",
      "accountBranch": "0001",
      "accountNumber": "00012345",
      "accountDigit": "6"
    },
    "fromName": "Pessoa Pagadora Exemplo",
    "fromTaxNumber": "***123456**",
    "fromBank": "Banco Exemplo",
    "fromIspb": "00000000",
    "fromBranch": "0123",
    "fromAccountNumber": "00045678",
    "toName": "Empresa Recebedora Exemplo",
    "toTaxNumber": "00000000000000",
    "toBank": "Instituição Liquidante Exemplo",
    "toIspb": "37753531",
    "toBranch": "0001",
    "toAccountNumber": "00012345"
  }
}`}
        />
        <Sub>Conciliar o crédito e o QR</Sub>
        <List
          items={[
            <>
              Procure <C>data.id</C>, o identificador da transação no liquidante, no{" "}
              <Link href="/conta/#extrato">extrato</Link> (<C>GET /v1/statements</C>).
            </>,
            <>Quando o liquidante informa o identificador end-to-end do Pix, ele vem em <C>data.endToEndId</C>.</>,
            <>
              Quando o crédito está vinculado a um QR salvo na conta, <C>data.qrCodeId</C> tem o mesmo valor do{" "}
              <C>qrCodeId</C> devolvido por <Link href="/pix/recebimento/#qr-dinamico">POST /v1/pix/qr-codes</Link>.
            </>,
            <>Use os campos de <C>data.account</C> para escolher a conta quando ela compartilha a URL com outras integrações.</>,
            <>
              <C>direction</C> pode ser <C>IN</C> ou <C>OUT</C>. O mesmo tipo de evento pode trazer <C>method</C>{" "}
              <C>PIX</C>, <C>TED</C>, <C>TEF</C>, <C>REFUND</C>, <C>FEE</C> ou <C>MED</C>.
            </>,
            <>
              <C>status</C> pode ser <C>PROCESSING</C>, <C>COMPLETED</C>, <C>REJECTED</C> ou <C>UNKNOWN</C>.
            </>,
          ]}
        />
        <Callout title="Crédito sem qrCodeId">
          <p>
            Em operações antigas ou sem referência conciliada, <C>data.qrCodeId</C> pode estar ausente. Nesse caso, use a
            conta e o identificador da transação para conferir o lançamento no extrato. A expiração de um QR não gera
            notificação.
          </p>
        </Callout>
      </Section>

      <Section id="pix-enviado" title="Exemplo: Pix enviado">
        <p>
          Este <C>pix.transfer.status_changed</C> confirma uma saída iniciada pela API. <C>data.id</C> identifica a
          intenção criada na API (o <C>intent_id</C>).
        </p>
        <CodeBlock
          lang="json"
          title="pix.transfer.status_changed · dados fictícios"
          code={`{
  "id": "fac44926-fdfe-49f3-9e31-85dd6db3c1f4",
  "type": "pix.transfer.status_changed",
  "occurredAt": "2026-12-14T13:22:06Z",
  "data": {
    "id": "22608af1-c9f4-4bb6-9b3d-32431360281e",
    "status": "COMPLETED",
    "amount": 82.4,
    "currency": "BRL",
    "idempotencyKey": "PEDIDO-EXEMPLO-082",
    "providerTransactionId": "TX-EXEMPLO-PIX-OUT-001",
    "rejectionReason": null,
    "endToEndId": "E3775353120261214132200000000002",
    "account": {
      "taxNumber": "00000000000000",
      "ispb": "37753531",
      "accountBranch": "0001",
      "accountNumber": "00012345",
      "accountDigit": "6"
    },
    "fromName": "Empresa Recebedora Exemplo",
    "fromTaxNumber": "00000000000000",
    "fromBank": "Instituição Liquidante Exemplo",
    "fromIspb": "37753531",
    "fromBranch": "0001",
    "fromAccountNumber": "00012345",
    "toName": "Pessoa Beneficiária Exemplo",
    "toTaxNumber": "***654321**",
    "toBank": "Banco Exemplo",
    "toIspb": "00000000",
    "toBranch": "0456",
    "toAccountNumber": "00098765"
  }
}`}
        />
        <Sub>Do pedido ao extrato</Sub>
        <List
          items={[
            <>
              Use <C>data.idempotencyKey</C> para vincular o evento ao pedido que enviou o header <C>Idempotency-Key</C>. Em
              confirmações antigas, o campo pode estar ausente.
            </>,
            <>
              <C>data.providerTransactionId</C> permite localizar o lançamento no extrato quando o liquidante já devolveu esse
              identificador.
            </>,
            <>
              A <Link href="/pix/pagamento/#status">consulta da transferência</Link> (
              <C>GET /v1/pix/transfers/{"{intent_id}"}</C>) usa <C>data.id</C>. No primeiro <C>PROCESSING</C>, o
              identificador do liquidante e os dados do beneficiário podem vir como <C>null</C>.
            </>,
            <>
              Se o end-to-end chegar depois do status final, outro evento pode trazer o mesmo <C>data.id</C> e o mesmo
              status, com novo <C>id</C> de envelope e <C>data.endToEndId</C> preenchido.
            </>,
            <>
              Os estados finais são <C>COMPLETED</C> e <C>REJECTED</C>.
            </>,
          ]}
        />
      </Section>

      <Section id="pix-estornado" title="Exemplo: estorno de Pix">
        <p>
          A empresa devolveu o Pix de R$ 150,75 do <a href="#pix-recebido">exemplo de Pix recebido</a>. O evento informa a
          saída da conta da empresa e identifica o Pix de origem.
        </p>
        <CodeBlock
          lang="json"
          title="transaction.status_changed · estorno · dados fictícios"
          code={`{
  "id": "1d491937-7f31-3503-9d05-7731f9bcb09d",
  "type": "transaction.status_changed",
  "occurredAt": "2026-12-14T14:25:00Z",
  "data": {
    "id": "RF-EXEMPLO-PIX-IN-001",
    "direction": "OUT",
    "method": "REFUND",
    "status": "COMPLETED",
    "amount": 150.75,
    "currency": "BRL",
    "rejectionReason": null,
    "originalTransactionId": "TX-EXEMPLO-PIX-IN-001",
    "originalSettlementId": "E3775353120261214131500000000001",
    "account": {
      "taxNumber": "00000000000000",
      "ispb": "37753531",
      "accountBranch": "0001",
      "accountNumber": "00012345",
      "accountDigit": "6"
    },
    "fromName": "Empresa Recebedora Exemplo",
    "fromTaxNumber": "00000000000000",
    "fromBank": "Instituição Liquidante Exemplo",
    "fromIspb": "37753531",
    "fromBranch": "0001",
    "fromAccountNumber": "00012345",
    "toName": "Pessoa Pagadora Exemplo",
    "toTaxNumber": "***123456**",
    "toBank": "Banco Exemplo",
    "toIspb": "00000000",
    "toBranch": "0123",
    "toAccountNumber": "00045678"
  }
}`}
        />
        <Sub>Vincular a devolução ao Pix recebido</Sub>
        <DocTable
          columns={["Campo", "Uso"]}
          rows={[
            [<C key="i">data.id</C>, "Identifica o lançamento da devolução no extrato."],
            [<C key="o">data.originalTransactionId</C>, <>Corresponde ao <C>data.id</C> do Pix recebido.</>],
            [<C key="s">data.originalSettlementId</C>, <>Corresponde ao <C>data.endToEndId</C> do Pix original.</>],
          ]}
        />
        <p>
          Os identificadores do Pix de origem são opcionais: vêm quando o banco fornece essas referências. Guarde a devolução
          como um lançamento próprio.
        </p>
      </Section>

      <Section id="pix-recusado" title="Exemplo: Pix recusado">
        <p>
          Quando o banco recusa ou cancela o Pix enviado pela API, a integração recebe o status <C>REJECTED</C>. Neste
          exemplo, o banco informou o motivo em <C>data.rejectionReason</C>.
        </p>
        <CodeBlock
          lang="json"
          title="pix.transfer.status_changed · recusa · dados fictícios"
          code={`{
  "id": "2ef0bf05-7fc6-4517-a9f5-24be92a3c83d",
  "type": "pix.transfer.status_changed",
  "occurredAt": "2026-12-14T14:30:00Z",
  "data": {
    "id": "117ac6ba-aa6f-4fd0-ac99-8e67707f98e5",
    "status": "REJECTED",
    "amount": 75,
    "currency": "BRL",
    "idempotencyKey": "PEDIDO-EXEMPLO-075",
    "providerTransactionId": "TX-EXEMPLO-PIX-OUT-002",
    "rejectionReason": "Saldo insuficiente.",
    "account": {
      "taxNumber": "00000000000000",
      "ispb": "37753531",
      "accountBranch": "0001",
      "accountNumber": "00012345",
      "accountDigit": "6"
    },
    "fromName": "Empresa Recebedora Exemplo",
    "fromTaxNumber": "00000000000000",
    "fromBank": "Instituição Liquidante Exemplo",
    "fromIspb": "37753531",
    "fromBranch": "0001",
    "fromAccountNumber": "00012345",
    "toName": "Pessoa Beneficiária Exemplo",
    "toTaxNumber": "***654321**",
    "toBank": "Banco Exemplo",
    "toIspb": "00000000",
    "toBranch": "0456",
    "toAccountNumber": "00098765"
  }
}`}
        />
        <Sub>Tratar a recusa</Sub>
        <List
          items={[
            <>
              Use <C>data.id</C> para localizar a intenção de pagamento e <C>data.idempotencyKey</C> para associá-la ao pedido
              original.
            </>,
            <>
              <C>REJECTED</C> encerra a operação. Se o motivo não estiver disponível, <C>rejectionReason</C> vem{" "}
              <C>null</C>.
            </>,
            <>
              Para conferir o estado, consulte <Link href="/pix/pagamento/#status">GET /v1/pix/transfers/{"{intent_id}"}</Link>{" "}
              com o valor de <C>data.id</C>. Use o <C>id</C> do envelope para identificar notificações repetidas.
            </>,
          ]}
        />
      </Section>

      <Section id="med" title="Exemplo: MED">
        <p>
          Eventos de MED (Mecanismo Especial de Devolução do Pix) e de infração do liquidante, com prefixos{" "}
          <C>MED_</C> ou <C>INFRACTION_</C>, são publicados no webhook da conta como <C>transaction.status_changed</C> com{" "}
          <C>method</C> <C>MED</C>. Valide a assinatura e a idempotência do envelope e concilie com o extrato.
        </p>
        <CodeBlock
          lang="json"
          title="transaction.status_changed · MED · dados fictícios"
          code={`{
  "id": "evt-med-001",
  "type": "transaction.status_changed",
  "occurredAt": "2026-12-20T14:30:00Z",
  "data": {
    "id": "TX-MED-001",
    "direction": "IN",
    "method": "MED",
    "status": "COMPLETED",
    "amount": 250.00,
    "currency": "BRL",
    "rejectionReason": "Suspeita de fraude",
    "endToEndId": "E3775353120261220143000000000001",
    "account": {
      "taxNumber": "00000000000000",
      "ispb": "37753531",
      "accountBranch": "0001",
      "accountNumber": "00012345",
      "accountDigit": "6"
    },
    "fromTaxNumber": "12345678901",
    "toTaxNumber": "98765432100"
  }
}`}
        />
        <List
          items={[
            <>
              <C>data.id</C> é o mesmo <C>id</C> listado em{" "}
              <Link href="/conta/#med">GET /v1/med</Link>, que traz o histórico dos registros de MED da conta.
            </>,
            <>
              O motivo vem em <C>data.rejectionReason</C> quando o liquidante o informa. A Lottopag não cria motivos nem
              identificadores ausentes.
            </>,
            <>
              O valor bloqueado por MED aparece em <C>blockedByMed</C> no <Link href="/conta/#saldo">saldo</Link>, quando
              informado pelo liquidante.
            </>,
          ]}
        />
      </Section>

      <Section id="onboarding" title="Exemplo: onboarding">
        <p>
          O evento <C>onboarding.status_changed</C> acompanha uma solicitação de abertura de conta feita pela integração de um
          parceiro. Neste exemplo, a conta foi aprovada.
        </p>
        <CodeBlock
          lang="json"
          title="onboarding.status_changed · dados fictícios"
          code={`{
  "id": "69960605-b99c-4418-95ed-c769c82db99b",
  "type": "onboarding.status_changed",
  "occurredAt": "2026-12-14T13:45:00Z",
  "data": {
    "id": "49cbe1d9-965b-4a3d-9897-c2fdb91366cb",
    "status": "ACCOUNT_APPROVED"
  }
}`}
        />
        <p>
          Use <C>data.id</C> em <C>GET /v1/onboardings/{"{id}"}</C> para verificar o estado atual da solicitação e obter os
          dados bancários quando estiverem disponíveis.
        </p>
      </Section>

      <Section id="campos" title="Campos para conciliar">
        <DocTable
          columns={["Campo", "Qual registro identifica"]}
          rows={[
            [<><C>id</C> no envelope e <C>X-Webhook-Id</C></>, "Identificam o evento e permanecem estáveis em cada reentrega. Servem para deduplicar."],
            [
              <C key="a">data.account</C>,
              "A conta que recebeu a notificação de movimentação. Identifique-a por ISPB, agência, número e dígito, quando houver.",
            ],
            [
              <C key="i">data.id</C>,
              <>
                A transação no liquidante em <C>transaction.status_changed</C>; a intenção Pix em{" "}
                <C>pix.transfer.status_changed</C>; a solicitação de abertura no evento de onboarding.
              </>,
            ],
            [<C key="e">data.endToEndId</C>, "Identificador end-to-end do Pix, quando informado em formato válido."],
            [<C key="r">data.rejectionReason</C>, <>Motivo da recusa informado pelo banco, ou <C>null</C> se indisponível.</>],
            [
              <C key="q">data.qrCodeId</C>,
              <>No Pix recebido, o <C>qrCodeId</C> do QR salvo na conta, quando o crédito está vinculado a ele.</>,
            ],
            [
              <><C>data.originalTransactionId</C> e <C>data.originalSettlementId</C></>,
              <>No estorno, o <C>data.id</C> e o <C>endToEndId</C> do Pix de origem, quando o banco os fornece.</>,
            ],
            [
              <C key="k">data.idempotencyKey</C>,
              "O pedido do integrador para o Pix enviado. Uma mesma operação pode ter mais de um evento de status.",
            ],
            [
              <C key="p">data.providerTransactionId</C>,
              "A transação no liquidante, para conciliar o Pix enviado com o extrato, quando disponível.",
            ],
          ]}
        />
        <List
          items={[
            <>
              Nos eventos de movimentação, os campos <C>from*</C> descrevem o pagador e os campos <C>to*</C>, o beneficiário.
            </>,
            <>
              Os documentos seguem o formato do liquidante e podem vir mascarados (por exemplo, <C>***123456**</C>). Só o CPF
              do pagador pode ser completado, e apenas se pelo menos seis dígitos visíveis conferirem, na posição certa, com
              um CPF cadastrado válido.
            </>,
            <>
              No Pix recebido, a conta pagadora precisa ser identificada sem ambiguidade pelo ISPB, agência e conta. No Pix
              enviado, a conta vinculada é usada quando os dados bancários são compatíveis; se o pagador vier sem documento,
              entra o documento cadastrado. Em caso de divergência, o dado recebido é preservado.
            </>,
            <>
              Os webhooks trazem <C>endToEndId</C>, a conta vinculada e os dados <C>from*</C>/<C>to*</C> quando disponíveis.
              Motivos e identificadores não são inventados pela Lottopag: dados indisponíveis vêm como <C>null</C>.
            </>,
            <>
              <C>occurredAt</C> é o horário de geração do evento, em UTC. <C>amount</C> é um número na unidade da moeda de{" "}
              <C>currency</C>: <C>150.75</C> significa R$ 150,75.
            </>,
          ]}
        />
      </Section>

    </DocPage>
  );
}
