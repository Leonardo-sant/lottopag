/**
 * Perguntas frequentes sobre MED e operação Pix (FAQ operacional de 28/12/2026).
 * A página /faq/, a busca e a versão em Markdown leem desta lista.
 */

export type FaqTable = { columns: string[]; rows: string[][] };

export type FaqQuestion = {
  id: string;
  question: string;
  /** Parágrafos da resposta. */
  answer: string[];
  /** Lista depois dos parágrafos. */
  items?: string[];
  table?: FaqTable;
  /** Parágrafo depois da lista ou da tabela. */
  after?: string;
  /** Onde a documentação trata do assunto. */
  link?: { href: string; label: string };
};

export type FaqGroup = { id: string; title: string; questions: FaqQuestion[] };

export const faqGroups: FaqGroup[] = [
  {
    id: "med",
    title: "Mecanismo Especial de Devolução (MED)",
    questions: [
      {
        id: "o-que-e-med",
        question: "O que é o MED?",
        answer: [
          "O Mecanismo Especial de Devolução (MED) é um conjunto de regras e procedimentos instituídos pelo Banco Central do Brasil para viabilizar a recuperação de recursos transacionados via Pix em situações de suspeita de fraude ou falha operacional elegível.",
        ],
        link: { href: "/conta/#med", label: "Consultar registros de MED pela API" },
      },
      {
        id: "prazo-med",
        question: "Qual é o prazo de tratamento de um MED?",
        answer: ["O prazo operacional para análise e tratamento é de até 8 dias úteis."],
      },
      {
        id: "prazo-compensacao",
        question: "Qual é o prazo para compensação do saldo em caso de tratamento positivo?",
        answer: [
          "Quando o tratamento é favorável à liberação dos recursos bloqueados, o prazo operacional para compensação do saldo é de até 72 horas úteis após a conclusão do tratamento.",
        ],
      },
      {
        id: "valor-med",
        question: "Qual é o valor de um MED?",
        answer: ["O valor de referência do MED corresponde ao valor da operação Pix contestada."],
      },
      {
        id: "valor-bloqueado",
        question: "O valor bloqueado pode ser superior ao valor da operação contestada?",
        answer: [
          "Sim. O valor total bloqueado na conta pode ser igual ou superior ao valor da operação contestada quando existirem outros bloqueios, restrições ou medidas de segurança aplicáveis, observadas as regras do Banco Central e os procedimentos da instituição responsável.",
          "Não confunda o valor contestado via MED com o saldo total indisponível na conta.",
        ],
        link: { href: "/conta/#saldo", label: "Saldo bloqueado e saldo bloqueado por MED na API" },
      },
      {
        id: "med-devolucao",
        question: "A abertura de um MED implica necessariamente a devolução dos recursos?",
        answer: [
          "Não. A devolução está condicionada ao resultado da análise, à disponibilidade dos recursos e aos critérios regulamentares aplicáveis.",
        ],
      },
    ],
  },
  {
    id: "chaves-invalidas",
    title: "Requisições Pix e chaves inválidas",
    questions: [
      {
        id: "atrasos",
        question: "Por que o envio de chaves Pix inválidas pode gerar atrasos?",
        answer: [
          "O envio de chaves inexistentes, canceladas ou com formato incorreto pode gerar consultas improdutivas ao DICT (Diretório de Identificadores de Contas Transacionais). O excesso dessas requisições pode causar:",
        ],
        items: [
          "consumo dos limites de consultas;",
          "enfileiramento e aumento da latência;",
          "lentidão nas transações válidas;",
          "restrições temporárias de consultas.",
        ],
      },
      {
        id: "bloqueios-temporarios",
        question: "Por que podem ocorrer bloqueios temporários?",
        answer: [
          "O Banco Central e as instituições participantes do Pix utilizam mecanismos de segurança, controle de volume de requisições (rate limit) e prevenção à varredura indevida de dados (enumeration). O excesso de consultas inválidas em determinado intervalo pode acionar esses mecanismos de proteção.",
        ],
      },
      {
        id: "ambiguidade",
        question: "O que é ambiguidade de chave Pix?",
        answer: [
          "Ocorre quando uma chave é enviada sem identificação adequada do seu tipo. CPF e telefone celular com DDD, por exemplo, podem ter os mesmos 11 dígitos numéricos.",
          "Sem a identificação correta, pode haver erros de consulta, rejeições, retentativas desnecessárias ou a identificação de um destinatário diferente do pretendido.",
        ],
      },
      {
        id: "tipos-de-chave",
        question: "Como evitar erros na identificação das chaves Pix?",
        answer: ["Nas integrações via API, informe corretamente o tipo e o formato da chave."],
        table: {
          columns: ["Tipo de chave", "Formato", "Identificador usual"],
          rows: [
            ["CPF", "11 dígitos numéricos", "CPF"],
            ["CNPJ", "14 dígitos numéricos", "CNPJ"],
            ["Telefone", "+55, DDD e número", "PHONE"],
            ["E-mail", "Endereço eletrônico válido", "EMAIL"],
            ["Chave aleatória", "UUID", "EVP"],
          ],
        },
        after: "Nos aplicativos e portais, selecione corretamente o tipo de chave antes de realizar a operação.",
        link: { href: "/pix/pagamento/#preparar-chave", label: "Preparar um pagamento por chave Pix" },
      },
    ],
  },
  {
    id: "boas-praticas",
    title: "Boas práticas operacionais",
    questions: [
      {
        id: "evitar-bloqueios",
        question: "Como evitar travamentos e bloqueios nas filas Pix?",
        answer: [],
        items: [
          "Valide previamente as chaves e os dígitos verificadores de CPF e CNPJ.",
          "Respeite os padrões de formatação das chaves.",
          "Evite retentativas automáticas de requisições rejeitadas por chaves inválidas.",
          "Confirme os dados do destinatário antes de efetivar a operação.",
          "Respeite os limites de consultas e requisições.",
          "Implemente controle de filas e concorrência.",
        ],
        link: { href: "/pix/pagamento/#revisar", label: "Revisar antes de confirmar" },
      },
      {
        id: "erro-chave-invalida",
        question: "O que fazer quando uma requisição retornar erro de chave inválida?",
        answer: [
          "Interrompa as retentativas automáticas, revise os dados enviados e faça uma nova requisição somente depois de corrigir a inconsistência identificada.",
        ],
        link: { href: "/erros/#codigos", label: "Códigos HTTP da API" },
      },
      {
        id: "o-que-fazer-bloqueio",
        question: "O que fazer em caso de bloqueio temporário das requisições Pix?",
        answer: [],
        items: [
          "Interrompa os disparos de requisições inconsistentes.",
          "Revise os dados e payloads das operações rejeitadas.",
          "Identifique e corrija a origem das falhas.",
          "Aguarde a janela de liberação da instituição responsável.",
          "Retome gradualmente o processamento das requisições corrigidas.",
        ],
      },
      {
        id: "bloqueio-nao-e-med",
        question: "Um bloqueio temporário de requisições Pix é considerado um MED?",
        answer: [
          "Não. O bloqueio de requisições decorrente de erros, excesso de consultas ou mecanismos de segurança tem natureza distinta do bloqueio financeiro decorrente de um MED.",
        ],
      },
    ],
  },
];

export const faqSummary: FaqTable = {
  columns: ["Procedimento", "Prazo ou condição"],
  rows: [
    ["Tratamento do MED", "Até 8 dias úteis"],
    ["Compensação após tratamento favorável à liberação", "Até 72 horas úteis"],
    ["Valor de referência do MED", "Valor da operação contestada"],
    ["Saldo total bloqueado", "Conforme bloqueios e restrições aplicáveis"],
    ["Bloqueio de requisições Pix", "Conforme a política de segurança da instituição"],
    ["Retentativa de chave inválida", "Somente após a correção dos dados"],
  ],
};

export const faqNote = "Os prazos desta página são operacionais e não representam prazos regulamentares universais.";
