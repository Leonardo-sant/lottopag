import type { Metadata } from "next";
import { Callout } from "@docs/components/callout";
import { CodeBlock } from "@docs/components/code-block";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { Endpoint } from "@docs/components/endpoint";
import { C, List, Section, Sub } from "@docs/components/section";
import { RequestExample } from "@docs/components/request-example";
import type { SeqStep } from "@docs/content/flow";
import { requests } from "@docs/content/requests";

export const metadata: Metadata = {
  title: "Credenciais e token",
  description: "Como gerar as credenciais no Internet Banking, autenticação OAuth client_credentials, escopos, validade do token e IPs autorizados da API Lottopag.",
};

const steps: SeqStep[] = [
  {
    from: "app", to: "api", kind: "request", method: "GET", label: "/health", note: "público, opcional", anchor: "health",
    detail: "Teste opcional de conectividade, sem autenticação. Confirma que o gateway responde antes de pedir o token.",
  },
  {
    from: "api", to: "app", kind: "response", label: "200 · gateway ativo", anchor: "health",
    detail: "HTTP 200 indica que o processo do gateway está ativo. Não comprova o core bancário nem o provedor Pix.",
  },
  {
    from: "app", to: "api", kind: "request", method: "POST", label: "/oauth/token", note: "Basic client_id:client_secret", anchor: "token",
    detail: "Sua aplicação envia client_id e client_secret em HTTP Basic, com grant_type=client_credentials no corpo form-urlencoded. O IP de saída precisa estar entre os IPs cadastrados na credencial.",
  },
  {
    from: "api", to: "app", kind: "response", label: "access_token", note: "válido por 1.800 s", anchor: "token",
    detail: "A API devolve o access_token, válido por 30 minutos. Não há refresh token: para renovar, repita a emissão.",
  },
  {
    from: "app", to: "api", kind: "request", label: "Rotas /v1", note: "Authorization: Bearer <access_token>", anchor: "bearer",
    detail: "Todas as rotas /v1 recebem o token no header Authorization: Bearer. Cada uma exige o escopo correspondente.",
  },
];

export default function Autenticacao() {
  return (
    <DocPage
      href="/autenticacao/"
      title="Credenciais e token"
      lead={
        <p>
          A API usa OAuth 2.0 com o grant <C>client_credentials</C>: ele autentica a sua integração, não um usuário final.
          Troque <C>client_id</C> e <C>client_secret</C> por um <C>access_token</C> e envie-o como Bearer nas rotas{" "}
          <C>/v1</C>.
        </p>
      }
      flow={{ lanes: ["app", "api"], steps, caption: "Sequência de autenticação: health, emissão de token e uso do Bearer." }}
      outline={[
        { anchor: "obter-credenciais", label: "Obter as credenciais" },
        { anchor: "requisitos", label: "Antes de começar" },
        { anchor: "variaveis", label: "Variáveis dos exemplos" },
        { anchor: "health", label: "Verificar o gateway" },
        { anchor: "token", label: "Emitir token de acesso" },
        { anchor: "escopos", label: "Escopos" },
        { anchor: "validade", label: "Validade e renovação" },
        { anchor: "allowlist", label: "IPs autorizados" },
        { anchor: "bearer", label: "Usar o token" },
        { anchor: "insomnia", label: "Coleção Insomnia" },
      ]}
    >
      <Section id="obter-credenciais" title="Obter as credenciais">
        <p>
          Gere as credenciais no Internet Banking da Lottopag, logado na conta que será vinculada à sua aplicação. A
          credencial dá acesso a essa conta.
        </p>
        <ol className="step-list">
          <li>
            <strong>Verifique a situação da conta.</strong> A emissão está disponível para contas ativas e aprovadas. Tenha
            o PIN transacional cadastrado para confirmar a geração.
          </li>
          <li>
            <strong>Acesse o Internet Banking da Lottopag.</strong> Faça login na conta que sua aplicação vai consultar ou
            movimentar pela API.
          </li>
          <li>
            <strong>Abra Configurações.</strong> No menu do Internet Banking, acesse <em>Configurações</em> para ver as
            opções da conta.
          </li>
          <li>
            <strong>Selecione Credenciais de API.</strong> Na seção <em>Credenciais de API</em>, inicie a emissão de uma
            credencial para a conta selecionada.
          </li>
          <li>
            <strong>Cadastre os IPs na primeira emissão.</strong> Informe de 1 a 16 IPs públicos de saída dos servidores
            que vão chamar a API. Adicione cada endereço IPv4 ou IPv6 individualmente. Tanto a emissão do token quanto as
            chamadas autenticadas devem partir de um dos IPs cadastrados.
          </li>
          <li>
            <strong>Gere e guarde as credenciais.</strong> Confirme com o PIN transacional e salve o <C>Client ID</C> e o{" "}
            <C>Client Secret</C> em um cofre de segredos.
          </li>
        </ol>
        <Callout tone="warning" title="O Client Secret aparece uma única vez">
          <p>
            O <C>Client Secret</C> só é exibido na emissão. Se perder o segredo, gere uma nova credencial e revogue a
            anterior.
          </p>
        </Callout>
        <p>
          Próximo passo: no backend da sua aplicação, use o <C>Client ID</C> e o <C>Client Secret</C> em{" "}
          <a href="#token">POST /oauth/token</a> com HTTP Basic. Depois, envie o <C>access_token</C> como Bearer nas
          chamadas autenticadas.
        </p>
      </Section>

      <Section id="requisitos" title="Antes de começar">
        <List
          items={[
            <>
              Gere <C>client_id</C> e <C>client_secret</C> no Internet Banking da Lottopag (veja{" "}
              <a href="#obter-credenciais">Obter as credenciais</a>) e confirme qual conta está vinculada à credencial.
            </>,
            <>
              Cadastre na credencial os IPs públicos de saída da sua aplicação, em IPv4 ou IPv6. Cada endereço é cadastrado
              individualmente.
            </>,
            <>Confirme os escopos concedidos à credencial.</>,
            <>Para gerar QR Codes, a conta precisa ter uma chave Pix aleatória cadastrada.</>,
            <>Combine com a Lottopag a conta e os destinos que podem ser usados em homologação.</>,
          ]}
        />
      </Section>

      <Section id="variaveis" title="Variáveis dos exemplos">
        <p>
          Os exemplos em curl, Node.js e Python leem credenciais e identificadores de variáveis de ambiente
          (<C>$ACCESS_TOKEN</C>, <C>process.env.ACCESS_TOKEN</C>, <C>os.environ[&apos;ACCESS_TOKEN&apos;]</C>). São nomes de
          conveniência, não variáveis exigidas pelo servidor. A URL base já vem preenchida.
        </p>
        <CodeBlock
          code={`export CLIENT_ID='<Client ID gerado no Internet Banking>'
export CLIENT_SECRET='<Client Secret gerado no Internet Banking>'
# Após autenticar:
export ACCESS_TOKEN='<access_token retornado>'
# Após preparar um pagamento:
export INTENT_ID='<UUID retornado>'
export IDEMPOTENCY_KEY='<chave estável deste pagamento>'`}
        />
        <p>
          Para testar sem exportar nada, use <strong className="font-semibold">Seus valores</strong> no topo da página: o
          que você preencher entra direto nos exemplos, só nesta aba do navegador.
        </p>
        <p className="!text-ink-muted text-[0.9375rem]">
          Evite expor segredos no histórico do shell ou em um terminal compartilhado.
        </p>
      </Section>

      <Endpoint id="health" method="GET" path="/health" title="Verificar o gateway" auth="Pública" effect="read">
        <p>
          Sem autenticação, query ou corpo. HTTP <C>200</C> indica que o processo do gateway está ativo. É um teste de
          conectividade: não verifica o core bancário nem o provedor Pix.
        </p>
        <RequestExample request={requests.health} />
      </Endpoint>

      <Endpoint
        id="token"
        method="POST"
        path="/oauth/token"
        title="Emitir token de acesso"
        auth="HTTP Basic"
      >
        <DocTable
          columns={["Parte", "Valor"]}
          code
          rows={[
            ["Authorization", <>Basic, com <C>client_id</C> como usuário e <C>client_secret</C> como senha.</>],
            ["Content-Type", <><C>application/x-www-form-urlencoded</C>. Não envie JSON nesta rota.</>],
            ["grant_type", <><C>client_credentials</C>, enviado em toda emissão.</>],
            ["scope", <>Opcional. Lista separada por espaços. Sem ele, vale o conjunto concedido à credencial.</>],
          ]}
        />
        <RequestExample title="Requisição" request={requests.token} />
        <p>Para pedir escopos explicitamente, envie também o parâmetro <C>scope</C>:</p>
        <RequestExample title="Com escopos explícitos" request={requests.tokenWithScope} />
        <Sub>Resposta</Sub>
        <p>
          O campo a usar é <C>access_token</C>, válido por 1.800 segundos. Copie o valor para <C>ACCESS_TOKEN</C> e envie{" "}
          <C>Authorization: Bearer &lt;token&gt;</C> nas próximas chamadas.
        </p>
        <CodeBlock
          lang="json"
          title="Resposta · exemplo parcial"
          code={`{
  "access_token": "<token retornado pela API>"
}`}
        />
        <p>
          Credencial incorreta ou IP fora dos cadastrados retornam <C>401</C> com o erro <C>invalid_client</C>.
        </p>
      </Endpoint>

      <Section id="escopos" title="Escopos">
        <p>Cada rota /v1 exige um escopo. Peça só os que a integração usa.</p>
        <DocTable
          columns={["Escopo", "Autoriza"]}
          code
          rows={[
            ["balance:read", "Consultar o saldo."],
            ["statements:read", "Consultar o extrato e os registros de MED."],
            ["pix:read", "Listar chaves Pix, consultar limites Pix e consultar o status de transferências."],
            ["pix:write", "Criar e excluir chaves aleatórias, criar QR Codes, preparar e confirmar pagamentos Pix."],
            ["webhooks:manage", "Consultar, configurar, substituir e excluir o webhook."],
          ]}
        />
        <Callout tone="warning" title="Permissões mínimas">
          <p>
            Uma integração de consulta precisa apenas dos escopos <C>read</C>. Não habilite <C>pix:write</C> ou{" "}
            <C>webhooks:manage</C> só para testar conectividade: essas permissões autorizam operações com efeito real.
          </p>
        </Callout>
      </Section>

      <Section id="validade" title="Validade e renovação">
        <p>
          O token vale <strong className="font-semibold">1.800 segundos (30 minutos)</strong>. Não há refresh token: para
          renovar, repita <C>POST /oauth/token</C> com a credencial.
        </p>
        <p>
          Controle a expiração no backend e renove de forma coordenada, perto do vencimento, para evitar que várias
          instâncias peçam um token novo ao mesmo tempo.
        </p>
      </Section>

      <Section id="allowlist" title="IPs autorizados">
        <p>
          Os IPs autorizados são cadastrados no Internet Banking, na emissão da credencial: de 1 a 16 IPs públicos de saída,
          cada endereço IPv4 ou IPv6 informado individualmente. A restrição vale tanto para a emissão de token quanto para
          as chamadas autenticadas. Um <C>401 invalid_client</C> pode significar credencial incorreta{" "}
          <strong className="font-semibold">ou IP não autorizado</strong>.
        </p>
        <p>
          Confira o IP público efetivo do processo que faz a chamada, considerando NAT, proxy e a família IPv4/IPv6 em uso.
        </p>
      </Section>

      <Section id="bearer" title="Usar o token">
        <p>Todas as rotas /v1 recebem o token no header de autorização:</p>
        <RequestExample request={requests.balance} />
      </Section>

      <Section id="insomnia" title="Coleção Insomnia">
        <p>
          Se você recebeu a coleção Insomnia da API, importe o arquivo YAML, selecione o <em>Base Environment</em> e
          preencha <C>base_url</C>, <C>client_id</C> e <C>client_secret</C>. Execute “Get access token” e copie o valor de{" "}
          <C>access_token</C> para a variável de mesmo nome; as demais requisições já o usam como Bearer.
        </p>
        <p>
          Os parâmetros <C>scope</C>, <C>from</C> e <C>to</C> vêm desabilitados. No Insomnia, parâmetro desabilitado não é
          enviado: habilite-o só quando quiser usá-lo. Campos marcados como confidenciais ainda podem aparecer em
          exportações da coleção.
        </p>
      </Section>
    </DocPage>
  );
}
