import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { C, List, Section } from "@docs/components/section";

export const metadata: Metadata = {
  title: "Respostas e erros",
  description: "Sinais de resposta da API Lottopag e como diagnosticar falhas de integração.",
};

export default function Erros() {
  return (
    <DocPage
      href="/erros/"
      title="Respostas e erros"
      lead={
        <p>
          Os sinais abaixo são os que a integração precisa reconhecer em cada fluxo. Para os demais casos, trate o status
          HTTP e o corpo reais de cada resposta e registre o suficiente para diagnosticar sem expor segredos.
        </p>
      }
      outline={[
        { anchor: "sinais", label: "Sinais de resposta" },
        { anchor: "nao-presumir", label: "O que não presumir" },
        { anchor: "suporte", label: "O que registrar para suporte" },
      ]}
    >
      <Section id="sinais" title="Sinais de resposta">
        <DocTable
          columns={["Sinal", "Significado e ação"]}
          rows={[
            [<><C>GET /health</C> · 200</>, "Gateway ativo. Não comprova disponibilidade do core bancário nem do provedor."],
            [
              <><C>/oauth/token</C> · 401</>,
              <>
                <C>invalid_client</C>: confira a credencial e a{" "}
                <Link href="/autenticacao/#allowlist">allowlist de IP</Link> (IPv4 e IPv6 são distintos).
              </>,
            ],
            [<><C>POST /v1/pix/keys</C> · 202</>, <><C>PROCESSING</C>: chave pendente. Consulte a listagem antes de repetir; cada chamada pode criar uma nova chave.</>],
            [
              <><C>DELETE /v1/pix/keys/{"{key}"}</C> · 404</>,
              <><C>pix_key_not_found</C>: a chave aleatória não existe na conta autenticada.</>,
            ],
            [<><C>GET /v1/pix/limits</C> · 503</>, "Os tetos da integração estão desabilitados."],
            [<>Confirmação · 202</>, <><C>PROCESSING</C>, resultado não final. Acompanhe a transferência; não crie outro pagamento.</>],
            [<>Transferência</>, <><C>PROCESSING</C> segue em andamento; <C>COMPLETED</C> e <C>REJECTED</C> são terminais. Na recusa, o motivo vem em <C>rejectionReason</C> do webhook.</>],
            [<><C>GET /v1/webhook</C> · 404</>, "Não há webhook configurado para a conta."],
            [<><C>DELETE /v1/webhook</C> · 204</>, "Exclusão concluída. A resposta não tem corpo."],
            [<>Seu receptor · 2xx</>, <>Evento aceito. Deduplique pelo <C>X-Webhook-Id</C>.</>],
            [<>Seu receptor · 408, 429 ou 5xx</>, <>A entrega é tentada de novo, até oito vezes no total, com o mesmo <C>X-Webhook-Id</C> e corpo.</>],
          ]}
        />
      </Section>

      <Section id="nao-presumir" title="O que não presumir">
        <p>
          Não assuma que toda falta de escopo retorna <C>403</C>, que todo parâmetro inválido retorna <C>422</C>, que uma
          transferência ausente retorna <C>404</C> ou que toda falha vem como <C>{`{"detail": ...}`}</C>. Confirme o status e
          o corpo reais de cada caso em homologação e trate qualquer resposta inesperada como incerta.
        </p>
      </Section>

      <Section id="suporte" title="O que registrar para suporte">
        <List
          items={[
            <>Horário com fuso, método e caminho da chamada.</>,
            <>Status HTTP observado.</>,
            <><C>intent_id</C> e a <C>Idempotency-Key</C> correspondente, quando houver.</>,
            <><C>providerTransactionId</C>, quando disponível.</>,
          ]}
        />
        <p>Guarde requisições e respostas apenas com controle de acesso e com os dados sensíveis mascarados.</p>
        <Callout tone="warning" title="Nunca envie segredos em tickets">
          <p>
            Não publique <C>client_secret</C>, <C>access_token</C>, <C>signingSecret</C>, o header <C>Authorization</C> ou
            payloads com dados bancários e pessoais em tickets ou logs compartilhados.
          </p>
        </Callout>
      </Section>
    </DocPage>
  );
}
