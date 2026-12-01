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
  description: "Configurar o webhook, verificar a assinatura HMAC-SHA256 e deduplicar entregas da API Lottopag.",
};

const steps: SeqStep[] = [
  { from: "hook", to: "hook", kind: "action", label: "Publicar endpoint HTTPS", anchor: "sentidos",
    detail: "Antes de tudo, publique um endpoint HTTPS sob o seu controle, pronto para receber e validar notificações.",
  },
  { from: "app", to: "api", kind: "request", method: "PUT", label: "/v1/webhook", note: "{ url }", anchor: "configurar",
    detail: "Sua aplicação registra a URL com PUT /v1/webhook. Reconfigurar encerra as entregas pendentes da configuração anterior.",
  },
  { from: "api", to: "app", kind: "response", label: "signingSecret", note: "exibido uma única vez", anchor: "configurar",
    detail: "A resposta traz o signingSecret, exibido uma única vez. Guarde-o em um gerenciador de segredos.",
  },
  { from: "api", to: "hook", kind: "request", label: "pix.transfer.status_changed", note: "X-Webhook-Timestamp · Id · Signature", anchor: "assinatura",
    detail: "A cada mudança de status de uma transferência Pix, a API envia o evento com os headers de timestamp, id e assinatura.",
  },
  { from: "hook", to: "hook", kind: "action", label: "Validar HMAC e deduplicar", anchor: "receber",
    detail: "O receptor valida o HMAC sobre timestamp.id.corpo_bruto e grava o X-Webhook-Id para não processar a mesma entrega duas vezes.",
  },
  { from: "hook", to: "api", kind: "response", label: "2xx", note: "aceito de forma durável", anchor: "receber",
    detail: "Aceita de forma durável, o receptor responde 2xx. Entregas com falha são tentadas até oito vezes.",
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
          A API avisa sua aplicação quando o status de uma transferência Pix muda. Você registra um endpoint HTTPS, guarda o
          segredo de assinatura e valida cada entrega antes de processá-la.
        </p>
      }
      flow={{
        lanes: ["app", "api", "hook"],
        steps,
        caption: "Sequência de webhooks: configurar, receber notificação assinada, responder 2xx e excluir.",
      }}
      outline={[
        { anchor: "sentidos", label: "Os dois sentidos" },
        { anchor: "consultar", label: "Consultar a configuração" },
        { anchor: "configurar", label: "Configurar ou substituir" },
        { anchor: "assinatura", label: "Verificar a assinatura" },
        { anchor: "receber", label: "Aceitar e deduplicar" },
        { anchor: "excluir", label: "Excluir a configuração" },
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
            <>Evento notificado: <C>pix.transfer.status_changed</C>, do fluxo de <Link href="/pix/pagamento/">pagamento Pix</Link>.</>,
            <>Entregas com falha são tentadas até oito vezes.</>,
            <>As três rotas agem sobre a configuração ativa; não há seleção entre várias assinaturas.</>,
          ]}
        />
      </Section>

      <Endpoint id="consultar" method="GET" path="/v1/webhook" title="Consultar a configuração" auth="Bearer" scope="webhooks:manage" effect="read">
        <p>Retorna a configuração atual. Sem parâmetros e sem corpo.</p>
        <RequestExample request={requests.webhookGet} />
        <p className="text-[0.9375rem] !text-ink-muted">
          Não conte com esta consulta para recuperar o <C>signingSecret</C>: ele é exibido uma única vez, na configuração.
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
        <Sub>Resposta e segredo</Sub>
        <p>
          A resposta traz o <C>signingSecret</C>, <strong className="font-semibold">exibido uma única vez</strong>. Guarde o
          valor exatamente como recebido em um gerenciador de segredos, sem passar por logs, e disponibilize-o ao serviço
          receptor. Ao reconfigurar, use o novo segredo; não presuma que o anterior continua válido.
        </p>
        <Callout tone="warning" title="Substituir interrompe entregas pendentes">
          <p>
            Reconfigurar encerra as entregas pendentes da configuração anterior. Prepare e teste o novo receptor antes do{" "}
            <C>PUT</C> e concilie, pela consulta de transferências, os eventos que deixarão de ser reenviados.
          </p>
        </Callout>
      </Endpoint>

      <Section id="assinatura" title="Verificar a assinatura">
        <p>Cada notificação é assinada com HMAC-SHA256 e chega com três headers:</p>
        <DocTable
          columns={["Header", "Conteúdo"]}
          code
          rows={[
            ["X-Webhook-Timestamp", "Timestamp Unix em segundos."],
            ["X-Webhook-Id", "Identificador da entrega, usado na assinatura e na deduplicação."],
            ["X-Webhook-Signature", <>Prefixo <C>sha256=</C> seguido do HMAC em hexadecimal.</>],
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
        <SignatureTool />
      </Section>

      <Section id="receber" title="Aceitar e deduplicar">
        <List
          items={[
            <>Capture o corpo bruto e valide a assinatura antes de interpretar o JSON.</>,
            <>
              Valide o <C>X-Webhook-Timestamp</C> com uma tolerância de relógio acordada com a Lottopag para recusar
              replays.
            </>,
            <>Grave o <C>X-Webhook-Id</C> em armazenamento com restrição de unicidade.</>,
            <>Aceite de forma durável e responda <C>2xx</C>. Uma duplicata já aceita recebe <C>2xx</C> sem repetir efeitos.</>,
            <>Processe a regra de negócio de forma idempotente, a partir do estado da transferência.</>,
          ]}
        />
        <p>
          Entregas com falha são tentadas até oito vezes. Mantenha a{" "}
          <Link href="/pix/pagamento/#status">consulta de transferência</Link> como rede de segurança da conciliação.
        </p>
      </Section>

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
    </DocPage>
  );
}
