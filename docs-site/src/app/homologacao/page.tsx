import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { C, Section } from "@docs/components/section";

export const metadata: Metadata = {
  title: "Roteiros de homologação",
  description: "Sequências de chamadas por objetivo e a matriz mínima de testes da API Lottopag.",
};

const arrow = <span className="text-ink-muted"> → </span>;

const matrix = [
  { area: "Autenticação", cases: ["Token válido", "Credencial inválida", "IP fora dos cadastrados", "Diferença entre IPv4 e IPv6", "Chave Pix inválida retorna 422, não 401"] },
  { area: "Recebimento Pix", cases: ["Criar chave aleatória (201 e 202)", "Excluir chave (204 e 404)", "QR estático", "QR dinâmico", "Timeout sem repetição às cegas"] },
  { area: "Preparação", cases: ["Por chave Pix", "Por copia e cola", "Revisão de recipient e expiresAt"] },
  { area: "Confirmação", cases: ["Limites consultados antes de confirmar", "Chave de idempotência estável", "Resposta PROCESSING", "Resultado terminal"] },
  { area: "Saldo, extrato e MED", cases: ["Schema real das respostas", "Saldo com campos null", "Datas de fronteira", "possiblyTruncated", "Lista de MED"] },
  {
    area: "Webhooks",
    cases: ["Vetor de teste da assinatura", "Callback válido", "Assinatura incorreta", "Corpo alterado", "Mensagem duplicada", "Reentrega com novo timestamp", "Falha temporária de aceitação", "Pix recebido com e sem qrCodeId", "Estorno vinculado ao Pix original", "Pix recusado com rejectionReason", "PROCESSING depois de estado final", "Evento de MED (method MED)"],
  },
];

export default function Homologacao() {
  return (
    <DocPage
      href="/homologacao/"
      title="Roteiros de homologação"
      lead={
        <p>
          Um roteiro por objetivo de integração, com a sequência de chamadas e o critério de conclusão, seguido da matriz
          mínima de casos a cobrir antes de operar em produção. Execute os cenários com efeito real só em conta e ambiente
          autorizados.
        </p>
      }
      outline={[
        { anchor: "roteiros", label: "Roteiros de integração" },
        { anchor: "matriz", label: "Matriz mínima de homologação" },
      ]}
    >
      <Section id="roteiros" title="Roteiros de integração">
        <DocTable
          columns={["Objetivo", "Sequência", "Concluído quando"]}
          rows={[
            [
              <Link key="r" href="/pix/recebimento/">Preparar recebimento</Link>,
              <span key="s" className="font-mono text-[0.8125rem]">/oauth/token{arrow}/v1/pix/keys{arrow}/v1/pix/qr-codes</span>,
              "QR criado e apresentado; crédito confirmado pelo webhook transaction.status_changed e localizado no extrato.",
            ],
            [
              <Link key="p" href="/pix/pagamento/#preparar-chave">Pagamento por chave</Link>,
              <span key="s" className="font-mono text-[0.8125rem]">
                /oauth/token{arrow}/v1/pix/intents{arrow}revisão{arrow}/confirm{arrow}/transfers/{"{id}"}
              </span>,
              "Desfecho terminal confirmado e conciliado.",
            ],
            [
              <Link key="cc" href="/pix/pagamento/#preparar-copia-e-cola">Pagamento por copia e cola</Link>,
              <>Mesmo fluxo, com <C>copyPaste</C> na preparação.</>,
              "A revisão considera os dados resolvidos a partir do código.",
            ],
            [
              <Link key="c" href="/conta/">Consulta financeira</Link>,
              <span key="s" className="font-mono text-[0.8125rem]">/health{arrow}/oauth/token{arrow}/v1/balance{arrow}/v1/statements</span>,
              "Token válido, respostas interpretadas e truncamento considerado.",
            ],
            [
              <Link key="w" href="/webhooks/">Receber notificações</Link>,
              <span key="s" className="font-mono text-[0.8125rem]">
                endpoint{arrow}PUT /v1/webhook{arrow}signingSecret{arrow}validar e deduplicar
              </span>,
              "Mensagem aceita de forma durável, HMAC confere e duplicatas não repetem efeitos.",
            ],
          ]}
        />
      </Section>

      <Section id="matriz" title="Matriz mínima de homologação">
        <p>Cada linha é uma área; cada item, um caso que precisa de evidência registrada.</p>
        <div className="mt-6 max-w-[760px] border-t-2 border-ink">
          {matrix.map((row) => (
            <div key={row.area} className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6">
              <p className="!mt-0 font-semibold">{row.area}</p>
              <ul className="flex flex-wrap gap-2">
                {row.cases.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-white px-3 py-1 text-[0.8125rem] text-ink ring-1 ring-inset ring-rule"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </DocPage>
  );
}
