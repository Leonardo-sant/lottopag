import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { C, List, Section } from "@docs/components/section";

export const metadata: Metadata = {
  title: "Respostas e erros",
  description: "Catálogo de códigos HTTP, sinais de resposta da API Lottopag e como diagnosticar falhas de integração.",
};

export default function Erros() {
  return (
    <DocPage
      href="/erros/"
      title="Respostas e erros"
      lead={
        <p>
          O catálogo abaixo diz o que cada código HTTP significa na API. Em seguida, os sinais que a integração precisa
          reconhecer em cada fluxo. Registre o suficiente para diagnosticar sem expor segredos.
        </p>
      }
      outline={[
        { anchor: "codigos", label: "Códigos HTTP" },
        { anchor: "sinais", label: "Sinais de resposta" },
        { anchor: "nao-presumir", label: "Ler o corpo da resposta" },
        { anchor: "suporte", label: "O que registrar para suporte" },
      ]}
    >
      <Section id="codigos" title="Códigos HTTP">
        <DocTable
          columns={["HTTP", "Quando ocorre"]}
          rows={[
            [<C key="200">200</C>, "Requisição concluída."],
            [<C key="400">400</C>, "Payload, query string ou parâmetro inválido."],
            [<C key="401">401</C>, "Token, credencial ou IP não autorizado. Não é usado para erros de chave Pix."],
            [<C key="403">403</C>, "Escopo insuficiente, conta desabilitada ou operação não permitida."],
            [<C key="404">404</C>, "Recurso ou transação não encontrado."],
            [<C key="409">409</C>, "Conflito de idempotência ou operação já processada."],
            [<C key="422">422</C>, "Recusa de negócio: chave Pix, QR Code, valor ou destinatário inválido."],
            [<C key="502">502</C>, "Falha de comunicação com o liquidante, ou recusa HTTP do liquidante."],
            [<C key="503">503</C>, "Indisponibilidade temporária do serviço ou do liquidante."],
          ]}
        />
        <Callout title="Recusa de negócio não é falha de autenticação">
          <p>
            Uma chave Pix, um QR Code, um valor ou um destinatário inválido retorna <C>422</C>, não <C>401</C>. Reserve o
            tratamento de <C>401</C> para credencial, token e IP. Para um Pix recusado depois de confirmado, leia também{" "}
            <C>data.rejectionReason</C> no <Link href="/webhooks/#pix-recusado">webhook</Link>: é o motivo devolvido pelo
            liquidante e pode vir <C>null</C>.
          </p>
        </Callout>
      </Section>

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

      <Section id="nao-presumir" title="Ler o corpo da resposta">
        <p>
          Use o código HTTP para decidir o tratamento e leia o corpo para o detalhe, como o <C>code</C> e a{" "}
          <C>message</C> das rotas de chaves Pix. Não dependa de um formato único de corpo de erro. Confirme em homologação
          o corpo real de cada caso que a sua integração trata e considere incerta qualquer resposta inesperada.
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
