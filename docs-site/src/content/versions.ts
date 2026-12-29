/**
 * Histórico de versões da documentação. A primeira entrada é a versão atual:
 * docsMeta.version e docsMeta.updated (nav.ts) leem daqui.
 *
 * Para publicar uma versão nova: acrescente uma entrada no topo, com a data por extenso e as mudanças.
 */

export type VersionChange = {
  /** Texto da mudança, em uma frase. */
  text: string;
  /** Link para a seção da documentação, quando houver. */
  href?: string;
  /** Mudança que pode exigir ajuste em integrações existentes. */
  attention?: boolean;
};

export type VersionEntry = {
  version: string;
  /** Data por extenso, como aparece no site. */
  date: string;
  /** Data ISO, para ordenação e para o Markdown de IA. */
  isoDate: string;
  title: string;
  changes: VersionChange[];
};

export const versions: VersionEntry[] = [
  {
    version: "1.3",
    date: "28 de dezembro de 2026",
    isoDate: "2026-12-28",
    title: "Nova URL base da API e FAQ de MED e Pix",
    changes: [
      {
        text: "A URL base da API passa a ser https://lpag-external-api.lottopag.com. Atualize o endereço na configuração da sua integração. Os caminhos das rotas não mudaram.",
        href: "/#base-url",
        attention: true,
      },
      {
        text: "Nova página de perguntas frequentes: prazos e valores do MED, chaves Pix inválidas, bloqueios temporários e boas práticas.",
        href: "/faq/",
      },
      { text: "Saldo, extrato e MED passa a vir depois das páginas de Pix no menu.", href: "/conta/" },
    ],
  },
  {
    version: "1.2",
    date: "20 de dezembro de 2026",
    isoDate: "2026-12-20",
    title: "Saldo detalhado, MED e códigos HTTP",
    changes: [
      {
        text: "Recusas de negócio (chave Pix, QR Code, valor ou destinatário inválido) retornam 422, não 401. O 401 fica restrito a token, credencial e IP.",
        href: "/erros/#codigos",
        attention: true,
      },
      { text: "Catálogo de códigos HTTP: 400, 401, 403, 404, 409, 422, 502 e 503.", href: "/erros/#codigos" },
      {
        text: "GET /v1/balance passa a trazer availableBalance, blockedBalance e blockedByMed. O amount continua por compatibilidade.",
        href: "/conta/#saldo",
      },
      { text: "Nova rota GET /v1/med para consultar os registros de MED da conta (escopo statements:read).", href: "/conta/#med" },
      {
        text: "Eventos de MED chegam ao webhook como transaction.status_changed com method MED.",
        href: "/webhooks/#med",
      },
    ],
  },
  {
    version: "1.1",
    date: "16 de dezembro de 2026",
    isoDate: "2026-12-16",
    title: "Chaves Pix, credenciais, webhooks com exemplos e limites Pix",
    changes: [
      { text: "Nova rota GET /v1/pix/limits, para consultar os limites antes de confirmar um pagamento.", href: "/pix/pagamento/#limites" },
      {
        text: "Webhooks trazem endToEndId, qrCodeId e rejectionReason, com exemplos de estorno e de Pix recusado.",
        href: "/webhooks/#pix-estornado",
      },
      { text: "O crédito de Pix recebido se liga ao QR Code por data.qrCodeId.", href: "/pix/recebimento/#conciliacao" },
      { text: "Regras para eventos de webhook fora de ordem.", href: "/webhooks/#receber" },
      {
        text: "Credenciais geradas pelo próprio cliente no Internet Banking, com 1 a 16 IPs autorizados.",
        href: "/autenticacao/#obter-credenciais",
      },
      {
        text: "Webhooks: três tipos de evento, regras da URL, vetor de teste da assinatura e reentregas.",
        href: "/webhooks/#eventos",
      },
      { text: "Novas rotas POST /v1/pix/keys e DELETE /v1/pix/keys/{key} para chaves aleatórias.", href: "/pix/recebimento/#criar-chave" },
    ],
  },
  {
    version: "1.0",
    date: "1 de dezembro de 2026",
    isoDate: "2026-12-01",
    title: "Primeira versão",
    changes: [
      { text: "Autenticação OAuth client_credentials, saldo e extrato.", href: "/autenticacao/" },
      { text: "Listagem de chaves Pix e criação de QR Codes estáticos e dinâmicos.", href: "/pix/recebimento/" },
      { text: "Pagamento Pix em duas etapas, com Idempotency-Key e consulta da transferência.", href: "/pix/pagamento/" },
      { text: "Configuração do webhook e assinatura HMAC-SHA256.", href: "/webhooks/" },
    ],
  },
];

export const currentVersion = versions[0];
