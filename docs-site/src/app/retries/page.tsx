import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { C, Section } from "@docs/components/section";

export const metadata: Metadata = {
  title: "Retries e resultados incertos",
  description: "Como repetir chamadas com segurança e o que fazer quando a resposta da API Lottopag se perde.",
};

export default function Retries() {
  return (
    <DocPage
      href="/retries/"
      title="Retries e resultados incertos"
      lead={
        <p>
          Em uma API que movimenta dinheiro, repetir a chamada errada custa caro. A regra geral: consultas podem ser
          repetidas com backoff; operações que criam ou confirmam algo precisam de reconciliação antes de qualquer nova
          tentativa.
        </p>
      }
      outline={[
        { anchor: "situacoes", label: "Tratamento por situação" },
        { anchor: "persistencia", label: "Persistência local sugerida" },
      ]}
    >
      <Section id="situacoes" title="Tratamento por situação">
        <DocTable
          columns={["Situação", "Tratamento"]}
          rows={[
            ["Consulta GET falha por rede", "Repita de forma controlada, com backoff e limite de tentativas."],
            ["Emissão de token falha", "Verifique credencial, IP de saída e relógio. Nunca registre o segredo para diagnosticar."],
            [
              "Chave Pix inválida",
              <>Não repita automaticamente. Corrija os dados antes de uma nova requisição. Veja o <Link href="/faq/#erro-chave-invalida">FAQ</Link>.</>,
            ],
            ["Criação de QR dá timeout", "Não repita às cegas: a criação não é idempotente. Concilie com a Lottopag."],
            ["Preparação de intenção dá timeout", "A preparação não tem idempotência garantida e não envia dinheiro: ela não confirma o pagamento."],
            [
              "Confirmação dá timeout",
              <>Consulte a transferência. Se repetir a confirmação, preserve <C>intent_id</C> e <C>Idempotency-Key</C>.</>,
            ],
            [<>Status continua <C>PROCESSING</C></>, <>Mantenha pendente e acompanhe. Não converta tempo decorrido em <C>REJECTED</C>.</>],
            ["Webhook repetido", <>Reconheça o mesmo <C>X-Webhook-Id</C> com <C>2xx</C>, sem reaplicar o efeito de negócio.</>],
            ["PUT ou DELETE do webhook", "Concilie o período afetado: a reconfiguração encerra as entregas pendentes."],
          ]}
        />
        <Callout tone="money" title="Não abra uma nova operação para resolver uma incerta">
          <p>
            Uma confirmação sem resposta pode ter movimentado recursos. Preparar outra intenção e confirmá-la pode resultar
            em dois pagamentos. Consulte o status e concilie antes de decidir.
          </p>
        </Callout>
      </Section>

      <Section id="persistencia" title="Persistência local sugerida">
        <p>Um registro por pagamento, criado antes da confirmação:</p>
        <DocTable
          columns={["Campo", "Por quê"]}
          code
          rows={[
            ["referencia_interna", "Liga o pagamento ao pedido ou obrigação do seu sistema."],
            ["intent_id", "Identifica a intenção, a confirmação e a transferência."],
            ["amount / currency", "Permite conferir o valor retornado na consulta."],
            ["idempotency_key", "Garante que repetições da confirmação sejam o mesmo pagamento."],
            ["ultimo_status", <>Último estado conhecido: <C>READY</C>, <C>PROCESSING</C>, <C>COMPLETED</C> ou <C>REJECTED</C>.</>],
            ["providerTransactionId", "Referência do provedor, quando disponível."],
          ]}
        />
        <p>
          Para os callbacks, guarde o <C>X-Webhook-Id</C> e o resultado da aceitação. Os nomes acima são sugestões de modelo;
          a API não exige uma tabela específica.
        </p>
      </Section>
    </DocPage>
  );
}
