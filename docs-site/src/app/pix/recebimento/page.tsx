import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { CodeBlock } from "@docs/components/code-block";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { Endpoint } from "@docs/components/endpoint";
import { RequestExample } from "@docs/components/request-example";
import { requests } from "@docs/content/requests";
import { C, Section, Sub } from "@docs/components/section";
import type { SeqStep } from "@docs/content/flow";

export const metadata: Metadata = {
  title: "Recebimento Pix",
  description: "Listar chaves Pix e criar QR Codes estáticos e dinâmicos na API Lottopag.",
};

const steps: SeqStep[] = [
  {
    from: "app", to: "api", kind: "request", method: "GET", label: "/v1/pix/keys", note: "pix:read", anchor: "chaves",
    detail: "Lista as chaves Pix da conta. Serve para confirmar que existe uma chave aleatória, usada na criação do QR.",
  },
  {
    from: "api", to: "app", kind: "response", label: "type · key · createdAt", anchor: "chaves",
    detail: "Cada chave vem com tipo, valor e data de criação. A rota não cria nem altera chaves.",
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
    detail: "O pagador conclui no banco dele. Confirme o crédito pelo processo de conciliação combinado com a Lottopag.",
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
        { anchor: "qr-estatico", label: "Criar QR estático" },
        { anchor: "qr-dinamico", label: "Criar QR dinâmico" },
        { anchor: "nao-idempotente", label: "Criação não idempotente" },
        { anchor: "conciliacao", label: "Conciliar recebimentos" },
      ]}
    >
      <Section id="modalidades" title="QR estático e dinâmico">
        <p>As duas modalidades usam a mesma rota; o que muda é o corpo enviado.</p>
        <DocTable
          columns={["Modalidade", "Corpo", "Resultado"]}
          rows={[
            ["Estático", <><C>{"{}"}</C> (JSON vazio)</>, <><C>type</C> <C>STATIC</C>, sem valor fixo.</>],
            [
              "Dinâmico",
              <><C>{"{ \"amount\": 10.0 }"}</C></>,
              <><C>type</C> <C>DYNAMIC</C>, com expiração de 7.200 segundos (2 horas).</>,
            ],
          ]}
        />
      </Section>

      <Endpoint id="chaves" method="GET" path="/v1/pix/keys" title="Listar chaves Pix" auth="Bearer" scope="pix:read" effect="read">
        <p>Lista as chaves da conta autenticada. A rota não cria, altera nem exclui chaves.</p>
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
          Use a lista para confirmar que existe uma chave aleatória antes de gerar QR Codes.
        </p>
      </Endpoint>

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
  "amount": 10.0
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
            ["qrCodeId", "Identificador do QR criado. Guarde-o para conciliação."],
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
          A resposta da criação confirma que o QR existe, <strong className="font-semibold">não que alguém pagou</strong>.
          Defina com a Lottopag o processo de confirmação de crédito recebido usado na sua conciliação; o{" "}
          <Link href="/conta/#extrato">extrato</Link> mostra as movimentações da conta.
        </p>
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
