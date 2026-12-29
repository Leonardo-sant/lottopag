/**
 * Versão em Markdown da documentação, para assistentes de IA e agentes de código.
 * Servida em /llms.txt, /llms-full.txt e /md/<página>.md, e copiada pelo botão "Copiar para IA".
 * Mantenha em sincronia com as páginas: só fatos que a documentação afirma.
 */

import { faqGroups, faqNote, faqSummary, type FaqTable } from "./faq";
import { docsMeta } from "./nav";
import { currentVersion, versions } from "./versions";

export const docsUrl = "https://docs.lottopag.com";

export type AiPage = { href: string; slug: string; title: string; summary: string; markdown: string };

const B = docsMeta.baseUrl;

const mdTable = (table: FaqTable) =>
  [table.columns, table.columns.map(() => "---"), ...table.rows].map((row) => `| ${row.join(" | ")} |`).join("\n");

const faqMarkdown = faqGroups
  .map((group) =>
    [
      `## ${group.title}`,
      ...group.questions.map((item) =>
        [
          `### ${item.question}`,
          ...item.answer,
          item.items?.map((text) => `- ${text}`).join("\n"),
          item.table && mdTable(item.table),
          item.after,
        ]
          .filter(Boolean)
          .join("\n\n"),
      ),
    ].join("\n\n"),
  )
  .join("\n\n");

export const aiPages: AiPage[] = [
  {
    href: "/",
    slug: "visao-geral",
    title: "Visão geral",
    summary: "URL base, caminho da integração, mapa das 16 operações e segurança das credenciais.",
    markdown: `# API Lottopag: visão geral

API externa da Lottopag para a conta vinculada à credencial: saldo, extrato, chaves Pix, QR Codes, pagamentos Pix em duas etapas e notificações por webhook.

- URL base: \`${B}\`
- Corpos de requisição em JSON, exceto \`POST /oauth/token\`, que recebe \`application/x-www-form-urlencoded\`.
- Rotas \`/v1\` exigem \`Authorization: Bearer <access_token>\`.
- A API opera sobre a conta já vinculada à credencial. Abertura e vínculo da conta são feitos com a Lottopag; \`client_id\`, \`client_secret\` e IPs autorizados são gerados pelo cliente no Internet Banking da Lottopag.

## Caminho da integração
1. Configurar: credenciais e IP de saída autorizado.
2. Autenticar: OAuth 2.0 \`client_credentials\`.
3. Operar: consultas (saldo, extrato) e Pix (QR, pagamentos).
4. Acompanhar: status da transferência e webhooks.

## Mapa da API
| Grupo | Operações |
|---|---|
| Conectividade e autenticação | \`GET /health\`, \`POST /oauth/token\` |
| Pix de recebimento | \`GET /v1/pix/keys\`, \`POST /v1/pix/keys\`, \`DELETE /v1/pix/keys/{key}\`, \`POST /v1/pix/qr-codes\` |
| Pix de pagamento | \`POST /v1/pix/intents\`, \`POST /v1/pix/intents/{intent_id}/confirm\`, \`GET /v1/pix/transfers/{intent_id}\` |
| Limites Pix | \`GET /v1/pix/limits\` |
| Saldo, extrato e MED | \`GET /v1/balance\`, \`GET /v1/statements\`, \`GET /v1/med\` |
| Webhooks | \`GET\`, \`PUT\` e \`DELETE /v1/webhook\` |

## Segurança
- Guarde \`client_secret\`, \`access_token\` e \`signingSecret\` em um gerenciador de segredos; nunca no código, em logs ou tickets.
- Peça só os escopos necessários: \`pix:write\` e \`webhooks:manage\` autorizam operações com efeito real.
- \`POST /v1/pix/intents/{intent_id}/confirm\` envia dinheiro real. Só chame depois de revisar destinatário e valor.
`,
  },
  {
    href: "/autenticacao/",
    slug: "autenticacao",
    title: "Credenciais e token",
    summary: "Gerar credenciais no Internet Banking, OAuth client_credentials, escopos, validade do token (1.800 s) e IPs autorizados.",
    markdown: `# Credenciais e token

OAuth 2.0 com grant \`client_credentials\`: autentica a integração, não um usuário final.

## Obter as credenciais (Internet Banking da Lottopag)
1. Verifique a situação da conta: a emissão está disponível para contas ativas e aprovadas, com PIN transacional cadastrado.
2. Acesse o Internet Banking da Lottopag com a conta que a aplicação vai consultar ou movimentar.
3. Abra Configurações.
4. Selecione Credenciais de API e inicie a emissão para a conta selecionada.
5. Na primeira emissão, cadastre de 1 a 16 IPs públicos de saída (cada IPv4 ou IPv6 individualmente). Emissão de token e chamadas autenticadas devem partir de um desses IPs.
6. Confirme com o PIN transacional e salve \`Client ID\` e \`Client Secret\` em um cofre de segredos. O \`Client Secret\` só é exibido na emissão; se perder, gere uma nova credencial e revogue a anterior.

Depois: use \`Client ID\` e \`Client Secret\` em \`POST /oauth/token\` com HTTP Basic, no backend.

## Antes de começar
- Gere \`client_id\` e \`client_secret\` no Internet Banking e confirme a conta vinculada.
- Cadastre na credencial os IPs públicos de saída (IPv4 ou IPv6, cada um individualmente).
- Confirme os escopos concedidos.
- Para gerar QR Codes, a conta precisa de uma chave Pix aleatória.

## GET /health
Pública, sem query nem corpo. HTTP 200 indica que o gateway está ativo; não verifica o core bancário nem o provedor Pix.

\`\`\`bash
curl --request GET "${B}/health"
\`\`\`

## POST /oauth/token
- Authorization: Basic, com \`client_id\` como usuário e \`client_secret\` como senha.
- Content-Type: \`application/x-www-form-urlencoded\` (não envie JSON).
- \`grant_type=client_credentials\` (enviado em toda emissão).
- \`scope\` (opcional): lista separada por espaços. Sem ele, vale o conjunto concedido à credencial.

\`\`\`bash
curl --request POST "${B}/oauth/token" \\
  --user "$CLIENT_ID:$CLIENT_SECRET" \\
  --header 'Content-Type: application/x-www-form-urlencoded' \\
  --data-urlencode 'grant_type=client_credentials'
\`\`\`

Resposta: o campo a usar é \`access_token\` (exemplo parcial: \`{"access_token": "<token>"}\`).
Credencial incorreta ou IP fora dos cadastrados: \`401\` com erro \`invalid_client\`.

## Escopos
| Escopo | Autoriza |
|---|---|
| \`balance:read\` | Consultar o saldo |
| \`statements:read\` | Consultar o extrato e os registros de MED |
| \`pix:read\` | Listar chaves Pix, consultar limites Pix e consultar status de transferências |
| \`pix:write\` | Criar e excluir chaves aleatórias, criar QR Codes, preparar e confirmar pagamentos Pix |
| \`webhooks:manage\` | Consultar, configurar, substituir e excluir o webhook |

## Validade e renovação
O token vale 1.800 segundos (30 minutos). Não há refresh token: repita \`POST /oauth/token\`. Controle a expiração no backend e renove de forma coordenada.

## Allowlist de IP
Vale para a emissão de token e para as chamadas autenticadas. \`401 invalid_client\` pode ser credencial incorreta ou IP não autorizado (considere NAT, proxy e IPv4/IPv6).

## Usar o token
\`\`\`bash
curl --request GET "${B}/v1/balance" \\
  --header "Authorization: Bearer $ACCESS_TOKEN"
\`\`\`
`,
  },
  {
    href: "/pix/recebimento/",
    slug: "pix-recebimento",
    title: "Recebimento Pix",
    summary: "Listar, criar e excluir chaves aleatórias e criar QR Codes estáticos e dinâmicos (não idempotente).",
    markdown: `# Recebimento Pix

A integração cria um QR Code e apresenta o código copia e cola ao pagador. O QR usa a primeira chave Pix aleatória da conta; não há campo para escolher outra chave.

| Modalidade | Corpo | Resultado |
|---|---|---|
| Estático | \`{}\` | \`type\` \`STATIC\`, sem valor fixo |
| Dinâmico | \`{"amount": 10.0}\` | \`type\` \`DYNAMIC\`, expira em 7.200 s (2 h) |

## GET /v1/pix/keys
Escopo \`pix:read\`. Lista as chaves da conta. Campos: \`type\`, \`key\`, \`createdAt\`. Se não houver chave aleatória, crie uma com \`POST /v1/pix/keys\`.

## POST /v1/pix/keys
Escopo \`pix:write\`. Cria uma chave aleatória (EVP) na conta vinculada ao token. Sem corpo; o valor da chave é gerado pelo serviço bancário. Chame pelo IP autorizado na credencial.

\`\`\`bash
curl --request POST "${B}/v1/pix/keys" \\
  --header "Authorization: Bearer $ACCESS_TOKEN"
\`\`\`

- \`201 Created\`: \`{"type": "EVP", "key": "4e7b2f8d-61a9-4c53-bd20-793fbc2cd48a", "createdAt": "2026-12-03T10:15:30"}\`. \`createdAt\` é hora local de São Paulo, sem offset, e pode vir \`null\`.
- \`202 Accepted\`: \`{"status": "PROCESSING"}\`, valor da chave ainda pendente. Acompanhe por \`GET /v1/pix/keys\` (\`pix:read\`).
- Não idempotente: cada POST pode criar uma nova chave. Em timeout ou 202, consulte as chaves antes de repetir.

## DELETE /v1/pix/keys/{key}
Escopo \`pix:write\`. Exclui uma chave aleatória da própria conta; \`{key}\` é o UUID da chave EVP. Sem corpo.

\`\`\`bash
curl --request DELETE "${B}/v1/pix/keys/4e7b2f8d-61a9-4c53-bd20-793fbc2cd48a" \\
  --header "Authorization: Bearer $ACCESS_TOKEN"
\`\`\`

- \`204 No Content\`: chave excluída, sem corpo.
- \`404 Not Found\`: \`{"code": "pix_key_not_found", "message": "Chave Pix aleatória não encontrada na conta."}\`.

## Outras respostas das rotas de chaves
| HTTP · código | Quando ocorre |
|---|---|
| 400 \`invalid_request\` | UUID da chave inválido na exclusão |
| 401 \`invalid_token\` / \`invalid_client_ip\` | Token inválido, ou IP de origem não aceito ou não identificado |
| 403 \`forbidden\` | Escopo \`pix:write\` ausente ou conta sem autorização para a operação |
| 5xx \`service_unavailable\` | Falha ou indisponibilidade do serviço bancário |

## POST /v1/pix/qr-codes (estático)
Escopo \`pix:write\`. Corpo \`{}\`. Resposta: \`copyPaste\`, \`qrCodeId\`, \`type\` = \`STATIC\`. Cria um QR real no provedor.

\`\`\`bash
curl --request POST "${B}/v1/pix/qr-codes" \\
  --header "Authorization: Bearer $ACCESS_TOKEN" \\
  --header 'Content-Type: application/json' \\
  --data-raw '{}'
\`\`\`

## POST /v1/pix/qr-codes (dinâmico)
Escopo \`pix:write\`.
- \`amount\`: número JSON positivo, no máximo duas casas decimais.
- Expiração de 7.200 s, não configurável.
- Não idempotente; não há \`Idempotency-Key\` nesta rota.
- Envie apenas \`amount\`: \`expiresIn\`, \`pixKey\`, \`description\` e \`payer\` não fazem parte do contrato.

Resposta: \`copyPaste\` (código para o pagador), \`qrCodeId\` (guarde com a referência da cobrança), \`type\` = \`DYNAMIC\`.

## Criação não idempotente
Em timeout, o QR pode já ter sido criado. Não repita às cegas; registre a operação e trate com a Lottopag.

## Conciliar
Criar o QR não comprova pagamento. A entrada do dinheiro chega pelo webhook \`transaction.status_changed\` (\`direction\` \`IN\`, \`method\` \`PIX\`, \`status\` \`COMPLETED\`); procure o \`data.id\` do evento no extrato. Se o crédito estiver vinculado a um QR salvo, \`data.qrCodeId\` repete o \`qrCodeId\` da criação (guarde-o com a referência da cobrança); em operações antigas ou sem referência conciliada ele pode faltar, e aí concilie pelo identificador e pelos dados da movimentação. A expiração de um QR não gera notificação. \`pix.transfer.status_changed\` e \`GET /v1/pix/transfers/{intent_id}\` são do fluxo de pagamento enviado, não de recebimento.
`,
  },
  {
    href: "/pix/pagamento/",
    slug: "pix-pagamento",
    title: "Pagamento Pix",
    summary: "Preparar intenção, revisar, consultar limites, confirmar com Idempotency-Key (dinheiro real) e consultar status.",
    markdown: `# Pagamento Pix

Duas etapas: preparar a intenção (não envia dinheiro) e confirmar (efetiva a transferência). Depois, acompanhe por consulta e webhook.

| Fase | Estado | O que fazer |
|---|---|---|
| Intenção preparada | \`READY\`, com \`recipient\` e \`expiresAt\` | Validar destinatário, valor e validade |
| Confirmação aceita | HTTP \`202\` com \`PROCESSING\` | Continuar acompanhando; não está concluído |
| Em andamento | \`PROCESSING\` | Consultar a transferência e receber o webhook |
| Finalizado | \`COMPLETED\` ou \`REJECTED\` | Registrar e conciliar |

O \`id\` da preparação é o \`intent_id\`, usado na confirmação e na consulta.

## POST /v1/pix/intents (por chave Pix)
Escopo \`pix:write\`. Cria a intenção; não envia dinheiro.

\`\`\`json
{ "amount": 2.0, "key": "<chave Pix verificada>", "keyType": "EMAIL" }
\`\`\`

\`keyType\` é opcional, mas evita ambiguidade entre CPF e telefone. Resposta: \`id\`, \`amount\`, \`currency\`, \`expiresAt\`, \`status\` = \`READY\`, \`recipient\`.

## POST /v1/pix/intents (por copia e cola)
\`\`\`json
{ "amount": 2.0, "copyPaste": "<codigo Pix completo>" }
\`\`\`
Não envie \`key\`/\`keyType\` junto com \`copyPaste\`. Revise o valor retornado.

## Revisar antes de confirmar
- Compare \`recipient\` com quem deveria receber.
- Confira \`amount\` e \`currency\`.
- Confirme que \`expiresAt\` não passou.
- Confira em \`GET /v1/pix/limits\` se o valor cabe no teto por transferência e no restante do dia.
- \`READY\` não é autorização para pagar.

## GET /v1/pix/limits
Escopo \`pix:read\`, de IP autorizado. Sem corpo nem parâmetros; a conta vem do token. Consulte antes de confirmar.

\`\`\`bash
curl --request GET "${B}/v1/pix/limits" \\
  --header "Authorization: Bearer $ACCESS_TOKEN"
\`\`\`

HTTP 200 (fictício): \`{"currency":"BRL","maxPerTransfer":5000,"dailyLimit":10000,"dailyUsed":2500,"dailyRemaining":7500,"dailyResetsAt":"2026-12-17T03:00:00Z","accountLimits":{"daytime":5000,"nighttime":1000,"sameHolder":null}}\`

| Campo | Interpretação |
|---|---|
| \`maxPerTransfer\` | Teto por transferência na integração, em reais |
| \`dailyLimit\` / \`dailyRemaining\` | Teto diário da integração e quanto resta no dia, em reais |
| \`dailyUsed\` | Confirmações do dia pela API, incluindo pendentes e recusadas após confirmar |
| \`dailyResetsAt\` | Próximo reinício, à meia-noite de America/Sao_Paulo, em UTC |
| \`accountLimits.daytime\` / \`.nighttime\` / \`.sameHolder\` | Limites da conta: diurno, noturno e mesma titularidade |

\`null\` em \`accountLimits\` = o banco não informou o valor. Tetos da integração desabilitados: HTTP 503.

## POST /v1/pix/intents/{intent_id}/confirm (ENVIA DINHEIRO REAL)
Escopo \`pix:write\`.
- \`intent_id\` no caminho.
- Header \`Idempotency-Key\` obrigatório: 1 a 128 caracteres entre letras, dígitos, \`_\`, \`.\`, \`:\` e \`-\`.
- Sem corpo.

\`\`\`bash
curl --request POST "${B}/v1/pix/intents/$INTENT_ID/confirm" \\
  --header "Authorization: Bearer $ACCESS_TOKEN" \\
  --header "Idempotency-Key: $IDEMPOTENCY_KEY"
\`\`\`

Resposta: HTTP \`202\` com \`status\` \`PROCESSING\` (não final).
Timeout ou resposta perdida: consulte a transferência. Se repetir, use o mesmo \`intent_id\` e a mesma \`Idempotency-Key\`. Nunca prepare outra intenção para substituir um resultado desconhecido (risco de pagamento duplicado).

## Idempotency-Key
Uma chave por pagamento, estável em todas as repetições da mesma confirmação. Nunca reutilize a chave de outro pagamento.

## GET /v1/pix/transfers/{intent_id}
Escopo \`pix:read\`. Para intenções já confirmadas. Campos: \`id\`, \`amount\`, \`currency\`, \`status\` (\`PROCESSING\` não final; \`COMPLETED\`/\`REJECTED\` terminais), \`providerTransactionId\` (quando disponível).

## Conciliação
- Persista \`intent_id\`, chave de idempotência, valor e último estado.
- \`PROCESSING\`: mantenha pendente.
- \`COMPLETED\`/\`REJECTED\`: registre o desfecho e o \`providerTransactionId\`.
- Não presuma ordem dos webhooks; em dúvida, consulte o estado atual.
- \`PROCESSING\` depois de \`COMPLETED\`/\`REJECTED\`: preserve o estado final. Um evento posterior com o mesmo \`data.id\` e status pode só completar o \`endToEndId\`.
- Em \`REJECTED\`, o motivo vem em \`data.rejectionReason\` do webhook (\`null\` se indisponível).
- Não converta tempo decorrido em \`REJECTED\`.
`,
  },
  {
    href: "/conta/",
    slug: "conta",
    title: "Saldo, extrato e MED",
    summary: "GET /v1/balance (saldo detalhado), GET /v1/statements (31 dias, até 20 itens) e GET /v1/med (registros de MED).",
    markdown: `# Saldo, extrato e MED

As rotas respondem pela conta vinculada à credencial. Não há parâmetro de conta (\`accountId\`).

## GET /v1/balance
Escopo \`balance:read\`. Sem query nem corpo.

\`\`\`bash
curl --request GET "${B}/v1/balance" \\
  --header "Authorization: Bearer $ACCESS_TOKEN"
\`\`\`

HTTP 200 (fictício): \`{"amount": 100.00, "currency": "BRL", "availableBalance": 100.00, "blockedBalance": 20.00, "blockedByMed": 5.00}\`

| Campo | Descrição |
|---|---|
| \`amount\` | Compatibilidade: saldo disponível quando o liquidante não distingue outro tipo |
| \`currency\` | Moeda, normalmente \`BRL\` |
| \`availableBalance\` | Saldo disponível informado pelo liquidante; \`null\` se não enviado |
| \`blockedBalance\` | Saldo bloqueado geral; não inclui automaticamente o MED |
| \`blockedByMed\` | Valor bloqueado por MED, só quando informado |

A API não calcula saldos ausentes: campo não enviado = \`null\`. \`amount\` continua por compatibilidade.

## GET /v1/statements
Escopo \`statements:read\`.
- \`from\` (opcional): data inicial \`YYYY-MM-DD\`.
- \`to\` (opcional): data final \`YYYY-MM-DD\`; não pode ser futura.
- Intervalo máximo de 31 dias.
- Sem datas: últimos 30 dias até hoje, fuso \`America/Sao_Paulo\`.

\`\`\`bash
curl --get "${B}/v1/statements" \\
  --header "Authorization: Bearer $ACCESS_TOKEN" \\
  --data-urlencode 'from=2026-11-01' \\
  --data-urlencode 'to=2026-11-30'
\`\`\`

## Extrato truncado
Cada consulta retorna até 20 itens. \`possiblyTruncated\` indica que o período pode ter mais lançamentos. Não há paginação, cursor nem \`limit\`: não envie \`page\` ou \`cursor\`. Dividir o período em janelas menores ajuda, mas não garante completude se uma janela passar de 20 itens.

## Valide em homologação
- Consulta sem datas, só com \`from\` e só com \`to\`.
- Formato dos lançamentos, fuso das datas e onde vem \`possiblyTruncated\`.
- Intervalo de exatamente 31 dias, intervalo maior e data final futura.
- Como obter todos os movimentos de um dia com mais de 20 lançamentos.
- Saldo com e sem \`availableBalance\`, \`blockedBalance\` e \`blockedByMed\`.
- Lista de MED vazia e com registros.

## GET /v1/med
Escopo \`statements:read\`, de IP autorizado. Lista os registros de MED (Mecanismo Especial de Devolução do Pix) da conta. Somente leitura: não cria, aprova nem encerra MED.

\`\`\`bash
curl --request GET "${B}/v1/med" \\
  --header "Authorization: Bearer $ACCESS_TOKEN"
\`\`\`

HTTP 200 (fictício): \`[{"id":"TX-MED-001","status":"COMPLETED","amount":250.00,"occurredAt":"2026-12-20T14:30:00","reason":"Suspeita de fraude","reference":"PEDIDO-123","payerTaxNumber":"12345678901","payerName":"Pagador Exemplo","receiverTaxNumber":"98765432100","receiverName":"Recebedor Exemplo"}]\`

- \`reason\`: motivo do liquidante, quando disponível; senão \`null\` (a Lottopag não cria motivo).
- \`reference\`: referência do liquidante ou do pedido; o \`id\` da transação serve de alternativa na conciliação.
- \`payer*\` / \`receiver*\`: dados das partes como recebidos e, quando seguro, vinculados à conta local; em conflito, prevalece o liquidante.
- Histórico: só eventos recebidos depois que a gravação de MED foi ativada; eventos antigos não são recriados.
`,
  },
  {
    href: "/webhooks/",
    slug: "webhooks",
    title: "Webhooks",
    summary: "Eventos, configuração, HMAC-SHA256, reentregas, deduplicação por X-Webhook-Id e exemplos de payload.",
    markdown: `# Webhooks

\`GET\`, \`PUT\` e \`DELETE /v1/webhook\` são chamadas da sua integração para a Lottopag (Bearer, escopo \`webhooks:manage\`). A notificação vem no sentido oposto, assinada com o \`signingSecret\`.

- Cada evento chega como POST com JSON (\`Content-Type: application/json\`) na URL registrada.
- As rotas agem sobre a configuração ativa; não há várias assinaturas.

## Eventos
| Tipo | Quando chega |
|---|---|
| \`transaction.status_changed\` | Movimentação na conta, incluindo Pix recebido e movimentações pelo Internet Banking |
| \`pix.transfer.status_changed\` | Mudança de status de Pix enviado pela API, para a conta pagadora |
| \`onboarding.status_changed\` | Mudança de status de cadastro acompanhado pela integração de um parceiro |

Topo de todo evento: \`id\` (= \`X-Webhook-Id\`), \`type\`, \`occurredAt\` (UTC) e \`data\`.

## GET /v1/webhook
HTTP 200 com \`url\` e \`updatedAt\`; sem cadastro, HTTP 404. Não devolve o \`signingSecret\`.

## PUT /v1/webhook
\`\`\`json
{ "url": "https://<seu-dominio>/webhooks/lpag" }
\`\`\`
URL: HTTPS, domínio público, porta 443, sem credenciais, query ou fragmento. As entregas seguem direto para ela.

HTTP 200: \`{"url": "...", "signingSecret": "...", "updatedAt": "2026-12-14T13:00:00Z"}\`. Cada PUT gera um novo segredo: guarde em um gerenciador de segredos. Reconfigurar encerra as entregas pendentes da configuração anterior.

## Verificar a assinatura
Headers: \`X-Webhook-Id\` (= \`id\` no topo do JSON), \`X-Webhook-Timestamp\` (Unix, segundos, da tentativa), \`X-Webhook-Signature\` (\`sha256=\` + HMAC hexadecimal).

\`\`\`
mensagem   = X-Webhook-Timestamp + "." + X-Webhook-Id + "." + raw_request_body
chave      = signingSecret em UTF-8 (não decodificar como hex)
algoritmo  = HMAC-SHA256
assinatura = "sha256=" + digest hexadecimal
\`\`\`

Use os bytes originais do corpo. Não faça parse e re-serialização antes de verificar.

Vetor de teste (fictício; corpo de exatamente 2 bytes, sem quebra de linha):
\`\`\`
signingSecret = exemplo-segredo
timestamp     = 1765713600
idDaEntrega   = 11111111-1111-4111-8111-111111111111
corpoOriginal = {}
assinatura    = sha256=fe3ac46598027059830ddcbabdad63091aba9c3565f2ada6bf47291fa6ced310
\`\`\`

Várias contas na mesma URL: cada configuração tem seu segredo. Em movimentações, use \`data.account\` para escolher o segredo; em onboarding, selecione pela URL ou teste os segredos associados a ela. Processe só depois de validar.

Reentregas: falhas de rede e respostas 408, 429 ou 5xx geram novas tentativas, até oito no total, com intervalo crescente. \`X-Webhook-Id\` e corpo se mantêm; timestamp e assinatura são recalculados. A ordem de chegada varia: reconcilie por \`data.id\` (um recurso pode ter vários eventos, cada um com seu \`id\` de envelope); preserve estados finais se um \`PROCESSING\` chegar depois.

\`\`\`js
import { createHmac, timingSafeEqual } from 'node:crypto';

function verifySignature(rawBody, timestamp, webhookId, signature, secret) {
  if (!Buffer.isBuffer(rawBody) || !timestamp || !webhookId) return false;
  if (!/^sha256=[0-9a-fA-F]{64}$/.test(signature || '')) return false;
  const message = Buffer.concat([Buffer.from(timestamp + '.' + webhookId + '.', 'utf8'), rawBody]);
  const expected = createHmac('sha256', Buffer.from(secret, 'utf8')).update(message).digest();
  const received = Buffer.from(signature.slice(7), 'hex');
  return received.length === expected.length && timingSafeEqual(received, expected);
}
\`\`\`

## Aceitar e deduplicar
1. Capture o corpo bruto e valide a assinatura antes de interpretar o JSON.
2. Valide o timestamp com a tolerância de replay combinada com a Lottopag.
3. Grave o \`X-Webhook-Id\` com restrição de unicidade.
4. Aceite de forma durável e responda \`2xx\`; duplicata já aceita recebe \`2xx\` sem repetir efeitos.
5. Processe de forma idempotente. Use \`GET /v1/pix/transfers/{intent_id}\` como rede de segurança.

## DELETE /v1/webhook
Exclui a configuração ativa e encerra entregas pendentes. Sucesso: HTTP \`204\`, sem corpo.

## Exemplo: Pix recebido (transaction.status_changed, dados fictícios)
\`\`\`json
{"id":"581c5040-450a-38dc-9d1c-01f29af79571","type":"transaction.status_changed","occurredAt":"2026-12-14T13:15:00Z","data":{"id":"TX-EXEMPLO-PIX-IN-001","direction":"IN","method":"PIX","status":"COMPLETED","amount":150.75,"currency":"BRL","rejectionReason":null,"endToEndId":"E3775353120261214131500000000001","qrCodeId":"qr_demo_dynamic_001","account":{"taxNumber":"00000000000000","ispb":"37753531","accountBranch":"0001","accountNumber":"00012345","accountDigit":"6"},"fromName":"Pessoa Pagadora Exemplo","fromTaxNumber":"***123456**","fromBank":"Banco Exemplo","fromIspb":"00000000","fromBranch":"0123","fromAccountNumber":"00045678","toName":"Empresa Recebedora Exemplo","toTaxNumber":"00000000000000","toBank":"Instituição Liquidante Exemplo","toIspb":"37753531","toBranch":"0001","toAccountNumber":"00012345"}}
\`\`\`
- Concilie procurando \`data.id\` (transação no liquidante) em \`GET /v1/statements\`.
- \`direction\`: \`IN\` ou \`OUT\`. \`method\`: \`PIX\`, \`TED\`, \`TEF\`, \`REFUND\`, \`FEE\` ou \`MED\`. \`status\`: \`PROCESSING\`, \`COMPLETED\`, \`REJECTED\` ou \`UNKNOWN\`.
- \`data.endToEndId\`: identificador end-to-end, quando informado pelo liquidante.
- \`data.qrCodeId\`: igual ao \`qrCodeId\` de \`POST /v1/pix/qr-codes\` quando o crédito está vinculado a um QR salvo; pode faltar em operações antigas ou sem referência conciliada. Expiração de QR não notifica.

## Exemplo: Pix enviado (pix.transfer.status_changed, dados fictícios)
\`\`\`json
{"id":"fac44926-fdfe-49f3-9e31-85dd6db3c1f4","type":"pix.transfer.status_changed","occurredAt":"2026-12-14T13:22:06Z","data":{"id":"22608af1-c9f4-4bb6-9b3d-32431360281e","status":"COMPLETED","amount":82.4,"currency":"BRL","idempotencyKey":"PEDIDO-EXEMPLO-082","providerTransactionId":"TX-EXEMPLO-PIX-OUT-001","rejectionReason":null,"endToEndId":"E3775353120261214132200000000002","account":{"taxNumber":"00000000000000","ispb":"37753531","accountBranch":"0001","accountNumber":"00012345","accountDigit":"6"},"fromName":"Empresa Recebedora Exemplo","fromTaxNumber":"00000000000000","fromBank":"Instituição Liquidante Exemplo","fromIspb":"37753531","fromBranch":"0001","fromAccountNumber":"00012345","toName":"Pessoa Beneficiária Exemplo","toTaxNumber":"***654321**","toBank":"Banco Exemplo","toIspb":"00000000","toBranch":"0456","toAccountNumber":"00098765"}}
\`\`\`
- \`data.id\` é o \`intent_id\` (usado em \`GET /v1/pix/transfers/{intent_id}\`).
- \`data.idempotencyKey\` vincula ao pedido com \`Idempotency-Key\`; pode faltar em confirmações antigas.
- \`data.providerTransactionId\` localiza o lançamento no extrato quando já devolvido. No primeiro \`PROCESSING\`, ele e os dados do beneficiário podem ser \`null\`. Finais: \`COMPLETED\` e \`REJECTED\`.
- Se o end-to-end chegar depois do status final, outro evento pode trazer o mesmo \`data.id\` e status, com novo \`id\` de envelope e \`data.endToEndId\` preenchido.

## Exemplo: estorno de Pix (transaction.status_changed, REFUND, dados fictícios)
\`\`\`json
{"id":"1d491937-7f31-3503-9d05-7731f9bcb09d","type":"transaction.status_changed","occurredAt":"2026-12-14T14:25:00Z","data":{"id":"RF-EXEMPLO-PIX-IN-001","direction":"OUT","method":"REFUND","status":"COMPLETED","amount":150.75,"currency":"BRL","rejectionReason":null,"originalTransactionId":"TX-EXEMPLO-PIX-IN-001","originalSettlementId":"E3775353120261214131500000000001","account":{"taxNumber":"00000000000000","ispb":"37753531","accountBranch":"0001","accountNumber":"00012345","accountDigit":"6"},"fromName":"Empresa Recebedora Exemplo","fromTaxNumber":"00000000000000","fromBank":"Instituição Liquidante Exemplo","fromIspb":"37753531","fromBranch":"0001","fromAccountNumber":"00012345","toName":"Pessoa Pagadora Exemplo","toTaxNumber":"***123456**","toBank":"Banco Exemplo","toIspb":"00000000","toBranch":"0123","toAccountNumber":"00045678"}}
\`\`\`
- \`data.id\`: lançamento da devolução no extrato. \`data.originalTransactionId\` = \`data.id\` do Pix recebido; \`data.originalSettlementId\` = \`endToEndId\` do Pix original.
- Os identificadores de origem são opcionais (vêm quando o banco os fornece). Guarde a devolução como lançamento próprio.

## Exemplo: Pix recusado (pix.transfer.status_changed, REJECTED, dados fictícios)
\`\`\`json
{"id":"2ef0bf05-7fc6-4517-a9f5-24be92a3c83d","type":"pix.transfer.status_changed","occurredAt":"2026-12-14T14:30:00Z","data":{"id":"117ac6ba-aa6f-4fd0-ac99-8e67707f98e5","status":"REJECTED","amount":75,"currency":"BRL","idempotencyKey":"PEDIDO-EXEMPLO-075","providerTransactionId":"TX-EXEMPLO-PIX-OUT-002","rejectionReason":"Saldo insuficiente.","account":{"taxNumber":"00000000000000","ispb":"37753531","accountBranch":"0001","accountNumber":"00012345","accountDigit":"6"},"fromName":"Empresa Recebedora Exemplo","fromTaxNumber":"00000000000000","fromBank":"Instituição Liquidante Exemplo","fromIspb":"37753531","fromBranch":"0001","fromAccountNumber":"00012345","toName":"Pessoa Beneficiária Exemplo","toTaxNumber":"***654321**","toBank":"Banco Exemplo","toIspb":"00000000","toBranch":"0456","toAccountNumber":"00098765"}}
\`\`\`
- \`data.id\` localiza a intenção; \`data.idempotencyKey\`, o pedido original. \`REJECTED\` encerra a operação; \`rejectionReason\` é \`null\` se indisponível.
- Confira o estado em \`GET /v1/pix/transfers/{intent_id}\` com \`data.id\`; use o \`id\` do envelope para identificar repetições.

## Exemplo: MED (transaction.status_changed, method MED, dados fictícios)
Eventos do liquidante com prefixo \`MED_\` ou \`INFRACTION_\` chegam ao webhook da conta como \`transaction.status_changed\` com \`method\` \`MED\`. Valide assinatura e idempotência do envelope e concilie com o extrato.
\`\`\`json
{"id":"evt-med-001","type":"transaction.status_changed","occurredAt":"2026-12-20T14:30:00Z","data":{"id":"TX-MED-001","direction":"IN","method":"MED","status":"COMPLETED","amount":250.00,"currency":"BRL","rejectionReason":"Suspeita de fraude","endToEndId":"E3775353120261220143000000000001","account":{"taxNumber":"00000000000000","ispb":"37753531","accountBranch":"0001","accountNumber":"00012345","accountDigit":"6"},"fromTaxNumber":"12345678901","toTaxNumber":"98765432100"}}
\`\`\`
- \`data.id\` é o mesmo \`id\` de \`GET /v1/med\`. Motivo em \`data.rejectionReason\` quando informado; a Lottopag não cria motivos nem identificadores.
- O valor bloqueado por MED aparece em \`blockedByMed\` no saldo, quando informado.

## Exemplo: onboarding (onboarding.status_changed, dados fictícios)
\`\`\`json
{"id":"69960605-b99c-4418-95ed-c769c82db99b","type":"onboarding.status_changed","occurredAt":"2026-12-14T13:45:00Z","data":{"id":"49cbe1d9-965b-4a3d-9897-c2fdb91366cb","status":"ACCOUNT_APPROVED"}}
\`\`\`
Use \`data.id\` em \`GET /v1/onboardings/{id}\` para ver o estado atual e os dados bancários quando disponíveis.

## Campos para conciliar
| Campo | Identifica |
|---|---|
| \`id\` no envelope / \`X-Webhook-Id\` | O evento; estável em cada reentrega, serve para deduplicar |
| \`data.account\` | Conta notificada (ISPB, agência, número, dígito) |
| \`data.id\` | Transação no liquidante (transaction), intenção Pix (pix.transfer) ou solicitação de abertura (onboarding) |
| \`data.endToEndId\` | Identificador end-to-end do Pix, quando informado em formato válido |
| \`data.rejectionReason\` | Motivo da recusa informado pelo banco, ou \`null\` |
| \`data.qrCodeId\` | QR salvo vinculado ao Pix recebido, quando houver |
| \`data.originalTransactionId\` / \`data.originalSettlementId\` | No estorno, \`data.id\` e \`endToEndId\` do Pix de origem |
| \`data.idempotencyKey\` | Pedido do integrador no Pix enviado; pode haver vários eventos de status |
| \`data.providerTransactionId\` | Transação no liquidante, para conciliar Pix enviado com o extrato |

\`from*\` = pagador, \`to*\` = beneficiário. Documentos no formato do liquidante, podendo vir mascarados (\`***123456**\`); só o CPF do pagador pode ser completado, se ao menos seis dígitos visíveis conferirem na posição certa com um CPF cadastrado válido. No Pix recebido, a conta pagadora precisa ser identificada sem ambiguidade por ISPB, agência e conta; no Pix enviado, a conta vinculada é usada se os dados bancários forem compatíveis (sem documento do pagador, entra o cadastrado; em divergência, preserva-se o recebido). Dados indisponíveis = \`null\`. \`occurredAt\` em UTC. \`amount\` na unidade da moeda (\`150.75\` = R$ 150,75).
`,
  },
  {
    href: "/erros/",
    slug: "erros",
    title: "Respostas e erros",
    summary: "Sinais de resposta conhecidos e o que registrar para suporte.",
    markdown: `# Respostas e erros

| Sinal | Significado e ação |
|---|---|
| \`GET /health\` 200 | Gateway ativo; não comprova core nem provedor |
| \`/oauth/token\` 401 \`invalid_client\` | Conferir credencial e allowlist de IP (IPv4/IPv6) |
| \`GET /v1/pix/limits\` 503 | Tetos da integração desabilitados |
| Confirmação 202 \`PROCESSING\` | Não final; acompanhar, não criar outro pagamento |
| Transferência | \`PROCESSING\` em andamento; \`COMPLETED\`/\`REJECTED\` terminais |
| \`POST /v1/pix/keys\` 202 \`PROCESSING\` | Chave pendente; consultar a listagem antes de repetir |
| \`DELETE /v1/pix/keys/{key}\` 404 \`pix_key_not_found\` | Chave aleatória não existe na conta |
| \`GET /v1/webhook\` 404 | Não há webhook configurado |
| \`DELETE /v1/webhook\` 204 | Exclusão concluída, sem corpo |
| Seu receptor 2xx | Evento aceito; deduplicar por \`X-Webhook-Id\` |
| Seu receptor 408, 429 ou 5xx | Nova tentativa, até oito no total, mesmo \`X-Webhook-Id\` e corpo |

## Códigos HTTP
| HTTP | Quando ocorre |
|---|---|
| 200 | Requisição concluída |
| 400 | Payload, query string ou parâmetro inválido |
| 401 | Token, credencial ou IP não autorizado (não é usado para erros de chave Pix) |
| 403 | Escopo insuficiente, conta desabilitada ou operação não permitida |
| 404 | Recurso ou transação não encontrado |
| 409 | Conflito de idempotência ou operação já processada |
| 422 | Recusa de negócio: chave Pix, QR, valor ou destinatário inválido |
| 502 | Falha de comunicação com o liquidante ou recusa HTTP dele |
| 503 | Indisponibilidade temporária do serviço ou do liquidante |

Recusa de negócio usa 422, não 401. Em Pix recusado depois de confirmado, leia também \`data.rejectionReason\` no webhook (pode ser \`null\`). Não dependa de um formato único de corpo de erro; confirme os corpos reais em homologação.

Para suporte, registre: horário com fuso, método e caminho, status HTTP, \`intent_id\` e \`Idempotency-Key\`, \`providerTransactionId\`. Nunca envie segredos, o header \`Authorization\` ou dados bancários e pessoais em tickets.
`,
  },
  {
    href: "/retries/",
    slug: "retries",
    title: "Retries e resultados incertos",
    summary: "O que repetir com backoff e o que precisa de reconciliação antes.",
    markdown: `# Retries e resultados incertos

| Situação | Tratamento |
|---|---|
| GET falha por rede | Repetir com backoff e limite |
| Emissão de token falha | Verificar credencial, IP de saída e relógio |
| Chave Pix inválida | Não repetir automaticamente; corrigir os dados antes de nova requisição |
| Criação de QR dá timeout | Não repetir às cegas (não idempotente); conciliar com a Lottopag |
| Preparação de intenção dá timeout | Não tem idempotência garantida e não envia dinheiro |
| Confirmação dá timeout | Consultar a transferência; se repetir, mesmo \`intent_id\` e \`Idempotency-Key\` |
| Status continua \`PROCESSING\` | Manter pendente; não converter em \`REJECTED\` |
| Webhook repetido | Responder 2xx sem reaplicar o efeito |
| PUT/DELETE do webhook | Conciliar o período: entregas pendentes são encerradas |

Uma confirmação sem resposta pode ter movimentado recursos. Não prepare e confirme outra intenção para resolver: pode gerar dois pagamentos.

Persistência sugerida por pagamento: referência interna, \`intent_id\`, \`amount\`/\`currency\`, \`idempotency_key\`, último status, \`providerTransactionId\`. Para callbacks: \`X-Webhook-Id\` e resultado da aceitação.
`,
  },
  {
    href: "/homologacao/",
    slug: "homologacao",
    title: "Roteiros de homologação",
    summary: "Sequências de chamadas por objetivo e matriz mínima de testes.",
    markdown: `# Roteiros de homologação

| Objetivo | Sequência | Concluído quando |
|---|---|---|
| Consulta financeira | /health → /oauth/token → /v1/balance → /v1/statements | Token válido, respostas interpretadas, truncamento considerado |
| Preparar recebimento | /oauth/token → /v1/pix/keys → /v1/pix/qr-codes | QR criado e apresentado; crédito confirmado pelo webhook transaction.status_changed e localizado no extrato |
| Pagamento por chave | /oauth/token → /v1/pix/intents → revisão → /confirm → /transfers/{id} | Desfecho terminal confirmado e conciliado |
| Pagamento por copia e cola | Mesmo fluxo, com copyPaste | Revisão considera os dados resolvidos do código |
| Receber notificações | endpoint → PUT /v1/webhook → signingSecret → validar e deduplicar | Aceite durável, HMAC confere, duplicatas sem efeito |

## Matriz mínima
- Autenticação: token válido, credencial inválida, IP fora dos cadastrados, IPv4 vs IPv6.
- Saldo e extrato: schema real, saldo com campos null, datas de fronteira, possiblyTruncated, lista de MED.
- Recebimento: criar chave aleatória (201 e 202), excluir chave (204 e 404), QR estático, QR dinâmico, timeout sem repetição às cegas.
- Preparação: por chave, por copia e cola, revisão de recipient e expiresAt.
- Confirmação: limites consultados antes de confirmar, chave de idempotência estável, PROCESSING, resultado terminal.
- Webhooks: vetor de teste da assinatura, callback válido, assinatura incorreta, corpo alterado, duplicata, reentrega com novo timestamp, falha temporária de aceitação, Pix recebido com e sem qrCodeId, estorno vinculado ao Pix original, Pix recusado com rejectionReason, PROCESSING depois de estado final.
`,
  },
  {
    href: "/faq/",
    slug: "faq",
    title: "FAQ: MED e operação Pix",
    summary: "Prazos e valores do MED, chaves Pix inválidas, bloqueios temporários e boas práticas.",
    markdown: `# FAQ: MED e operação Pix

## Resumo operacional
${mdTable(faqSummary)}

${faqNote}

${faqMarkdown}
`,
  },
  {
    href: "/referencia/",
    slug: "referencia",
    title: "Todas as rotas",
    summary: "As 16 operações com método, escopo e efeito.",
    markdown: `# Todas as rotas

| Método | Caminho | Escopo | Efeito |
|---|---|---|---|
| GET | /health | público | Leitura |
| POST | /oauth/token | HTTP Basic | Emite token |
| GET | /v1/balance | balance:read | Leitura |
| GET | /v1/statements | statements:read | Leitura |
| GET | /v1/med | statements:read | Leitura |
| GET | /v1/pix/keys | pix:read | Leitura |
| POST | /v1/pix/keys | pix:write | Cria chave aleatória |
| DELETE | /v1/pix/keys/{key} | pix:write | Exclui chave aleatória |
| POST | /v1/pix/qr-codes | pix:write | Cria QR |
| POST | /v1/pix/intents | pix:write | Prepara, sem enviar dinheiro |
| GET | /v1/pix/limits | pix:read | Leitura |
| POST | /v1/pix/intents/{intent_id}/confirm | pix:write | Envia dinheiro real |
| GET | /v1/pix/transfers/{intent_id} | pix:read | Leitura |
| GET | /v1/webhook | webhooks:manage | Leitura |
| PUT | /v1/webhook | webhooks:manage | Altera entregas |
| DELETE | /v1/webhook | webhooks:manage | Altera entregas |

Eventos (enviados ao endpoint configurado, assinados com HMAC-SHA256): \`transaction.status_changed\` (movimentação na conta, inclui Pix recebido), \`pix.transfer.status_changed\` (Pix enviado pela API), \`onboarding.status_changed\` (cadastro acompanhado por parceiro).
`,
  },
  {
    href: "/versoes/",
    slug: "versoes",
    title: "Histórico de versões",
    summary: `Versão atual ${currentVersion.version} (${currentVersion.date}) e o que mudou em cada versão.`,
    markdown: `# Histórico de versões

Versão atual: ${currentVersion.version}, de ${currentVersion.date}. As rotas continuam em \`/v1\`: o número da versão da documentação não faz parte do caminho da API. Itens marcados com **Atenção** podem exigir ajuste em integrações existentes.

${versions
  .map(
    (entry) =>
      `## Versão ${entry.version} (${entry.isoDate}): ${entry.title}\n${entry.changes
        .map((change) => `- ${change.attention ? "**Atenção:** " : ""}${change.text}`)
        .join("\n")}`,
  )
  .join("\n\n")}
`,
  },
];

export function aiPageFor(href: string) {
  return aiPages.find((page) => page.href === href) ?? null;
}

export function mdUrl(page: AiPage) {
  return `${docsUrl}/md/${page.slug}.md`;
}

export const llmsTxt = `# API Lottopag

> Documentação da API externa da Lottopag: OAuth client_credentials, saldo, extrato, QR Codes Pix, pagamentos Pix em duas etapas (preparar e confirmar) e webhooks assinados com HMAC-SHA256. URL base: ${B}

Regras críticas: POST /v1/pix/intents/{intent_id}/confirm envia dinheiro real e só deve ser chamado depois de revisão; use uma Idempotency-Key estável por pagamento; valide a assinatura do webhook sobre o corpo bruto.

## Documentação
${aiPages.map((page) => `- [${page.title}](${mdUrl(page)}): ${page.summary}`).join("\n")}

## Opcional
- [Documentação completa em um arquivo](${docsUrl}/llms-full.txt)
- [Regras para agentes de código](${docsUrl}/ia/)
`;

export const llmsFullTxt = `# API Lottopag: documentação completa

Fonte: ${docsUrl} · versão ${docsMeta.version} · atualizada em ${docsMeta.updated}

${aiPages.map((page) => page.markdown.trim()).join("\n\n---\n\n")}
`;

export const agentRules = `# API Lottopag

Documentação: ${docsUrl}/llms-full.txt (leia antes de escrever código desta integração). Versão ${docsMeta.version}, de ${docsMeta.updated}; mudanças em ${docsUrl}/versoes/.

## Contexto
- URL base: ${B}
- Auth: POST /oauth/token com HTTP Basic (client_id:client_secret), form-urlencoded, grant_type=client_credentials. Token Bearer válido por 1.800 s, sem refresh token.
- Credenciais vêm de variáveis de ambiente (CLIENT_ID, CLIENT_SECRET). Nunca escreva segredos no código, em logs ou em testes.

## Regras obrigatórias
- Nunca chame POST /v1/pix/intents/{intent_id}/confirm sem uma etapa explícita de aprovação: ele envia dinheiro real.
- Gere uma Idempotency-Key por pagamento (1 a 128 caracteres: letras, dígitos, _ . : -) e reutilize a mesma em toda repetição da confirmação.
- Em timeout da confirmação, consulte GET /v1/pix/transfers/{intent_id} antes de qualquer nova tentativa. Nunca crie outra intenção para substituir um resultado incerto.
- PROCESSING não é final; só COMPLETED e REJECTED encerram o pagamento.
- Não repita POST /v1/pix/qr-codes às cegas: a criação não é idempotente.
- No webhook, valide HMAC-SHA256 sobre timestamp + "." + id + "." + corpo bruto, antes de qualquer JSON.parse; deduplique por X-Webhook-Id e responda 2xx.
- Extrato: no máximo 31 dias por consulta, até 20 itens; trate possiblyTruncated. Não envie page, cursor nem limit.
- QR: envie só amount (ou {} no estático); não acrescente expiresIn, pixKey, description ou payer.
- Intenção de pagamento: use key/keyType ou copyPaste, nunca os dois na mesma requisição.
- Não invente campos, status HTTP ou formatos de erro que a documentação não descreve; trate respostas inesperadas como incertas.
`;
