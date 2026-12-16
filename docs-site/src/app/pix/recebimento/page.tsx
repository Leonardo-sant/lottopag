import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { CodeBlock } from "@docs/components/code-block";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { Endpoint } from "@docs/components/endpoint";
import { RequestExample } from "@docs/components/request-example";
import { requests } from "@docs/content/requests";
import { C, List, Section, Sub } from "@docs/components/section";
import type { SeqStep } from "@docs/content/flow";

export const metadata: Metadata = {
  title: "Recebimento Pix",
  description: "Listar, criar e excluir chaves Pix aleatórias e criar QR Codes estáticos e dinâmicos na API Lottopag.",
};

const steps: SeqStep[] = [
  {
    from: "app", to: "api", kind: "request", method: "GET", label: "/v1/pix/keys", note: "pix:read", anchor: "chaves",
    detail: "Lista as chaves Pix da conta. Serve para confirmar que existe uma chave aleatória, usada na criação do QR. Se não houver, crie uma com POST /v1/pix/keys.",
  },
  {
    from: "api", to: "app", kind: "response", label: "type · key · createdAt", anchor: "chaves",
    detail: "Cada chave vem com tipo, valor e data de criação.",
  },
  {
    from: "app", to: "api", kind: "request", method: "POST", label: "/v1/pix/qr-codes", note: "{} ou { amount }", anchor: "qr-estatico",
    detail: "Corpo vazio cria um QR estático; com amount, um QR dinâmico que expira em 2 horas. A criação não é idempotente.",
  },
  {
    from: "api", to: "app", kind: "response", label: "copyPaste · qrCodeId · type", anchor: "qr-dinamico",
    detail: "A API devolve o código copia e cola, o identificador do QR e o tipo (STATIC ou DYNAMIC).",
  },
  {
    from: "app", to: "payer", kind: "request", label: "Exibe o QR ou o copia e cola", anchor: "conciliacao",
    detail: "Sua aplicação apresenta o código ao pagador. Criar o QR não significa que alguém pagou.",
  },
  {
    from: "payer", to: "payer", kind: "action", label: "Paga pelo app do banco", anchor: "conciliacao",
    detail: "O pagador conclui no banco dele. O crédito chega pelo webhook transaction.status_changed, com o qrCodeId quando vinculado ao QR, e aparece no extrato.",
  },
];

export default function Recebimento() {
  return (
    <DocPage
      href="/pix/recebimento/"
      title="Recebimento Pix"
      lead={
        <p>
          Para receber, a integração cria um QR Code no provedor e apresenta ao pagador o código copia e cola. O QR usa a
          primeira chave Pix aleatória da conta; não é possível escolher outra chave na criação.
        </p>
      }
      flow={{
        lanes: ["app", "api", "payer"],
        steps,
        caption: "Sequência de recebimento: listar chaves, criar QR, apresentar ao pagador.",
      }}
      outline={[
        { anchor: "modalidades", label: "QR estático e dinâmico" },
        { anchor: "chaves", label: "Listar chaves Pix" },
        { anchor: "criar-chave", label: "Criar chave aleatória" },
        { anchor: "excluir-chave", label: "Excluir chave aleatória" },
        { anchor: "qr-estatico", label: "Criar QR estático" },
        { anchor: "qr-dinamico", label: "Criar QR dinâmico" },
        { anchor: "erros-chaves", label: "Outras respostas das chaves" },
        { anchor: "nao-idempotente", label: "Criação não idempotente" },
        { anchor: "conciliacao", label: "Conciliar recebimentos" },
      ]}
    >
      <Section id="modalidades" title="QR estático e dinâmico">
        <p>As duas modalidades usam a mesma rota; o que muda é o corpo enviado.</p>
        <DocTable
          columns={["Modalidade", "Corpo", "Resultado"]}
          rows={[
            ["Estático", <><C>{"{}"}</C> (JSON vazio)</>, <><C>type</C> <C>STATIC</C>, sem valor fixo: o valor é informado pelo pagador.</>],
            [
              "Dinâmico",
              <><C>{"{ \"amount\": 10.00 }"}</C></>,
              <><C>type</C> <C>DYNAMIC</C>, com expiração de 7.200 segundos (2 horas).</>,
            ],
          ]}
        />
      </Section>

      <Endpoint id="chaves" method="GET" path="/v1/pix/keys" title="Listar chaves Pix" auth="Bearer" scope="pix:read" effect="read">
        <p>
          Lista as chaves da conta autenticada. Para criar ou excluir uma chave aleatória, use{" "}
          <a href="#criar-chave">POST /v1/pix/keys</a> e <a href="#excluir-chave">DELETE /v1/pix/keys/{"{key}"}</a>.
        </p>
        <RequestExample request={requests.pixKeys} />
        <Sub>Campos de cada chave</Sub>
        <DocTable
          columns={["Campo", "Descrição"]}
          code
          rows={[
            ["type", "Tipo da chave."],
            ["key", "Valor da chave. Trate como dado sensível quando aplicável."],
            ["createdAt", "Data de criação."],
          ]}
        />
        <p className="text-[0.9375rem] !text-ink-muted">
          Use a lista para confirmar que existe uma chave aleatória antes de gerar QR Codes. Se não houver, crie uma.
        </p>
      </Endpoint>

      <Endpoint
        id="criar-chave"
        method="POST"
        path="/v1/pix/keys"
        title="Criar chave aleatória"
        auth="Bearer"
        scope="pix:write"
        effect="creates"
      >
        <p>
          Cria uma chave Pix aleatória (EVP) na conta vinculada ao token. Envie a requisição sem corpo: o valor da chave é
          gerado pelo serviço bancário. Faça a chamada pelo IP autorizado na credencial.
        </p>
        <RequestExample request={requests.pixKeyCreate} />
        <Sub>201 Created · chave criada</Sub>
        <CodeBlock
          lang="json"
          title="Resposta"
          code={`{
  "type": "EVP",
  "key": "4e7b2f8d-61a9-4c53-bd20-793fbc2cd48a",
  "createdAt": "2026-12-03T10:15:30"
}`}
        />
        <p className="text-[0.9375rem] !text-ink-muted">
          <C>createdAt</C> usa data e hora local de São Paulo, sem offset, e pode vir <C>null</C> quando a data não for
          informada.
        </p>
        <Sub>202 Accepted · chave pendente</Sub>
        <p>A solicitação foi aceita, mas o valor da chave ainda não está disponível.</p>
        <CodeBlock
          lang="json"
          title="Resposta"
          code={`{
  "status": "PROCESSING"
}`}
        />
        <p>
          Acompanhe pela <a href="#chaves">listagem de chaves</a> (<C>GET /v1/pix/keys</C>, escopo <C>pix:read</C>).
        </p>
        <Callout tone="warning" title="Cada chamada pode criar uma nova chave">
          <p>
            A rota não é idempotente. Em caso de timeout ou de resposta <C>202</C>, consulte as chaves da conta antes de
            repetir a chamada.
          </p>
        </Callout>
      </Endpoint>

      <Endpoint
        id="excluir-chave"
        method="DELETE"
        path="/v1/pix/keys/{key}"
        title="Excluir chave aleatória"
        auth="Bearer"
        scope="pix:write"
        effect="deletes"
      >
        <p>
          Exclui uma chave aleatória da própria conta. No caminho, use o UUID da chave EVP, como aparece em{" "}
          <C>key</C> na listagem. Envie a requisição sem corpo.
        </p>
        <RequestExample request={requests.pixKeyDelete} />
        <p>
          Sucesso é HTTP <C>204 No Content</C>, sem corpo: não tente ler JSON da resposta.
        </p>
        <Sub>404 Not Found · chave não encontrada</Sub>
        <CodeBlock
          lang="json"
          title="Resposta"
          code={`{
  "code": "pix_key_not_found",
  "message": "Chave Pix aleatória não encontrada na conta."
}`}
        />
        <Callout tone="warning" title="QR Codes usam a primeira chave aleatória">
          <p>
            Novos QR Codes são criados com a primeira chave aleatória disponível na conta. Antes de excluir uma chave,
            confirme qual chave seus recebimentos usam.
          </p>
        </Callout>
      </Endpoint>

      <Section id="erros-chaves" title="Outras respostas das rotas de chaves">
        <p>
          Respostas possíveis em <C>POST /v1/pix/keys</C> e <C>DELETE /v1/pix/keys/{"{key}"}</C>, além das descritas acima.
        </p>
        <DocTable
          columns={["HTTP · código", "Quando ocorre"]}
          rows={[
            [<><C>400</C> · <C>invalid_request</C></>, "UUID da chave inválido na exclusão."],
            [
              <><C>401</C> · <C>invalid_token</C> / <C>invalid_client_ip</C></>,
              "Token inválido, ou IP de origem não aceito ou não identificado.",
            ],
            [<><C>403</C> · <C>forbidden</C></>, <>Escopo <C>pix:write</C> ausente ou conta sem autorização para a operação.</>],
            [<><C>5xx</C> · <C>service_unavailable</C></>, "Falha ou indisponibilidade do serviço bancário."],
          ]}
        />
      </Section>

      <Endpoint
        id="qr-estatico"
        method="POST"
        path="/v1/pix/qr-codes"
        title="Criar QR estático"
        auth="Bearer"
        scope="pix:write"
        effect="creates"
      >
        <p>Envie um corpo JSON vazio para um QR sem valor fixo.</p>
        <RequestExample request={requests.qrStatic} />
        <p>
          A resposta traz <C>copyPaste</C>, <C>qrCodeId</C> e <C>type</C> igual a <C>STATIC</C>. O código não é
          personalizável.
        </p>
        <Callout tone="warning" title="Efeito real">
          <p>
            A chamada cria um QR no provedor mesmo sem <C>amount</C>. Execute só em conta e ambiente autorizados. Criar o QR
            não representa crédito recebido.
          </p>
        </Callout>
      </Endpoint>

      <Endpoint
        id="qr-dinamico"
        method="POST"
        path="/v1/pix/qr-codes"
        title="Criar QR dinâmico"
        auth="Bearer"
        scope="pix:write"
        effect="creates"
      >
        <CodeBlock
          lang="json"
          title="Corpo"
          code={`{
  "amount": 10.00
}`}
        />
        <DocTable
          columns={["Campo ou regra", "Comportamento"]}
          rows={[
            [<C key="a">amount</C>, "Número JSON positivo, com no máximo duas casas decimais."],
            ["Chave usada", "Primeira chave aleatória disponível na conta."],
            ["Expiração", "7.200 segundos (2 horas). Não é configurável no corpo."],
            ["Idempotência", <>Não idempotente. Não há <C>Idempotency-Key</C> nesta rota.</>],
          ]}
        />
        <RequestExample title="Requisição" request={requests.qrDynamic} />
        <Sub>Campos da resposta</Sub>
        <DocTable
          columns={["Campo", "Uso"]}
          code
          rows={[
            ["copyPaste", "Código Pix copia e cola para apresentar ao pagador."],
            ["qrCodeId", <>Identificador do QR criado. Guarde-o com a referência da cobrança: o webhook de Pix recebido o devolve em <C>data.qrCodeId</C>.</>],
            ["type", <><C>DYNAMIC</C> nesta modalidade.</>],
          ]}
        />
        <p className="text-[0.9375rem] !text-ink-muted">
          Envie apenas <C>amount</C>. Campos como <C>expiresIn</C>, <C>pixKey</C>, <C>description</C> ou <C>payer</C> não
          fazem parte do contrato desta rota.
        </p>
      </Endpoint>

      <Section id="nao-idempotente" title="Criação não idempotente">
        <p>
          Se a conexão cair depois do envio, o QR pode já ter sido criado. Repetir a chamada às cegas cria outro QR. Registre
          a operação e trate o caso com a Lottopag antes de gerar um novo código para o mesmo recebimento.
        </p>
      </Section>

      <Section id="conciliacao" title="Conciliar recebimentos">
        <p>
          A resposta da criação confirma que o QR existe, <strong className="font-semibold">não que alguém pagou</strong>. A
          entrada do dinheiro é notificada pelo webhook <C>transaction.status_changed</C>, com <C>direction</C>{" "}
          <C>IN</C>, <C>method</C> <C>PIX</C> e <C>status</C> <C>COMPLETED</C>. Veja o{" "}
          <Link href="/webhooks/#pix-recebido">exemplo de Pix recebido</Link>.
        </p>
        <List
          items={[
            <>
              Se o crédito estiver vinculado a um QR salvo na conta, <C>data.qrCodeId</C> repete o <C>qrCodeId</C> devolvido
              na criação. Use-o para encontrar a cobrança.
            </>,
            <>
              Use <C>data.id</C> para localizar o lançamento no <Link href="/conta/#extrato">extrato</Link>.
            </>,
          ]}
        />
        <Callout tone="warning" title="Quando o qrCodeId não vem">
          <p>
            Em operações antigas ou sem referência conciliada, <C>data.qrCodeId</C> pode estar ausente. Concilie pelo
            identificador da transação e pelos dados da movimentação no extrato. A expiração de um QR não gera webhook.
          </p>
        </Callout>
        <Callout title="Recebimento não é pagamento enviado">
          <p>
            O evento <C>pix.transfer.status_changed</C> e a rota <C>GET /v1/pix/transfers/{"{intent_id}"}</C> pertencem ao
            fluxo de <Link href="/pix/pagamento/">pagamento enviado</Link>. Não os use como confirmação de um QR recebido.
          </p>
        </Callout>
      </Section>
    </DocPage>
  );
}
