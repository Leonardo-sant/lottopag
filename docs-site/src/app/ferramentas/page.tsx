import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@docs/components/doc-page";
import { Section } from "@docs/components/section";
import { IdempotencyTool, SignatureTool, StatementRangeTool } from "@docs/components/tools";

export const metadata: Metadata = {
  title: "Ferramentas de teste",
  description: "Calcule a assinatura HMAC do webhook, valide Idempotency-Keys e confira o período do extrato da API Lottopag.",
};

export default function Ferramentas() {
  return (
    <DocPage
      href="/ferramentas/"
      title="Ferramentas de teste"
      lead={
        <p>
          Três verificações que costumam travar a homologação, para rodar aqui mesmo. Tudo é calculado neste navegador:
          nenhum dado é enviado e nenhuma chamada é feita à API.
        </p>
      }
      outline={[
        { anchor: "assinatura", label: "Assinatura do webhook" },
        { anchor: "idempotency-key", label: "Idempotency-Key" },
        { anchor: "periodo", label: "Período do extrato" },
      ]}
    >
      <Section id="assinatura" title="Assinatura do webhook">
        <p>
          Confira se o seu receptor calcula o mesmo HMAC-SHA256 que a API. Regras completas em{" "}
          <Link href="/webhooks/#assinatura">Verificar a assinatura</Link>.
        </p>
        <SignatureTool />
      </Section>

      <Section id="idempotency-key" title="Idempotency-Key">
        <p>
          A confirmação de pagamento exige uma chave por pagamento. Veja <Link href="/pix/pagamento/#idempotencia">Idempotency-Key</Link>.
        </p>
        <IdempotencyTool />
      </Section>

      <Section id="periodo" title="Período do extrato">
        <p>
          Confira <Link href="/conta/#extrato">from e to</Link> antes de consultar o extrato.
        </p>
        <StatementRangeTool />
      </Section>
    </DocPage>
  );
}
