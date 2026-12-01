# Design — site Lottopag

Registro do sistema visual como foi construído. Tokens em `src/app/globals.css` (`@theme`).

## Mundo

Extrato operacional: cada página lê como um fluxo de transações rastreáveis. Campos escuros inteiros
(hero, conciliação, encerramento) alternam com seções claras de leitura. Sem grades de cards com ícone;
listas com réguas finas e uma régua forte (2px, preto) abrindo cada lista comparável.

## Cor

Cores amostradas dos arquivos de logotipo: amarelo `#F2B70C` e preto.

| Token | Valor | Uso |
|---|---|---|
| `brand` | `#F2B70C` | CTA primário, encerramento comercial (campo inteiro), estado liquidado, rotas do fluxo. Texto sobre ele sempre preto |
| `brand-ink` | `#8A6400` | Dourado escuro para ícones, foco e anéis em fundo claro (≥ 3:1). Não usar para texto corrido |
| `coal-900` / `coal-950` | `#0E0E10` / `#050506` | Cabeçalho, hero, rodapé, seção de conciliação |
| `coal-800` | `#18181B` | Painel do fluxo ilustrativo |
| `ink` / `ink-muted` | `#0E0E10` / `#4A4A50` | Texto em fundo claro |
| `paper` / `paper-2` | `#F7F7F5` / `#EFEFEB` | Fundos claros |
| `mist` / `mist-strong` | `#A1A1AA` / `#D4D4D8` | Texto secundário em fundo escuro |

Links de texto: preto com sublinhado amarelo de 2px. Estados de transação: pendente (cinza),
processado (branco), liquidado (amarelo), sempre com rótulo.

## Logotipo

`BrandMark` (`src/components/brand-mark.tsx`) usa `lottopag-logo-negativo.png` em fundo escuro e
`lottopag-logo.png` em fundo claro, a 32px de altura. Favicon: símbolo recortado do logotipo.

## Tipografia

Instrument Sans (next/font), pesos 400–600. Display com tracking -0.025 a -0.035em; corpo 15–18px,
medida até ~65ch; numerais tabulares (`.tabular`) em valores e etapas.

## Componentes

- **Botões:** pílula; primário amarelo com texto preto, variante preta sobre o campo amarelo, secundários com contorno.
- **StatusChip:** pendente / processado / liquidado, ponto + rótulo, variantes para fundo claro e escuro.
- **Listas comparáveis:** Cash-In e Cash-Out em colunas paralelas com as mesmas linhas.
- **Linha do tempo:** horizontal compacta (home), vertical com atividades (implantação).
- **Cards:** apenas para conteúdo consultado separadamente (atividades por etapa, formulário).

## Movimento

**Malha de rotas no hero** (`src/components/hero-network.tsx`): um canvas com nós assimétricos
(abertos atrás do título, mais densos à direita e nas bordas) ligados aos vizinhos mais próximos.
Deriva lenta; a cada poucos segundos um pulso amarelo percorre uma rota. Perto do cursor, nós e
rotas passam a amarelo e surgem conexões latentes, com leve atração. Sem hover: só ambiente, menos
nós e pulsos mais espaçados. Com movimento reduzido: quadro estático. Pausa fora da tela.


Um momento autoral: o painel "Fluxo ilustrativo" avança estados das transações a cada 2,2 s e as rotas
tracejadas correm entre estágios. Hover com deslocamento curto de setas (ease-out-expo). Tudo
desligado com `prefers-reduced-motion`.

## Portal de documentação (docs.lottopag.com, `docs-site/`)

Mesmo mundo, em modo leitura. Tokens repetidos em `docs-site/src/app/globals.css`, mais
`brand-wash` (`#FDF3D4`, fundo de aviso e de passo aceso) e JetBrains Mono, usada só em código,
rotas e identificadores.

- **Moldura:** barra carvão de 60px com logotipo negativo, "Docs", busca (Ctrl K / `/`) e régua amarela de 2px; menu lateral em papel com grupos (Começar, Fluxos, Operação, Referência) e, na página atual, as rotas dela; coluna direita (≥1280px) com mini-diagrama e sumário.
- **Diagrama de sequência** (`sequence-diagram.tsx`): raias Sua aplicação · API Lottopag (carvão) · Seu webhook/Pagador, linhas de vida tracejadas, setas cheias para chamadas e tracejadas para respostas, passos numerados que levam à rota. O passo da seção em leitura acende em amarelo e a seta corre no sentido da chamada; no celular vira lista numerada.
- **Rota** (`endpoint.tsx`): régua preta de 2px, título h2, barra carvão com método + caminho (parâmetros em amarelo) e copiar URL, ficha com autenticação, escopo e efeito. "Envia dinheiro real" (fundo preto, texto amarelo) é exclusivo da confirmação Pix.
- **Métodos:** GET contorno, POST amarelo, PUT preto com amarelo, DELETE preto.
- **Código:** painel carvão, strings amarelas, comentários cinza, botão copiar.
- **Avisos:** nota (branco), atenção (`brand-wash`) e dinheiro (carvão, ícone amarelo). Sem faixa lateral colorida.
- **Tabelas:** cabeçalho com régua preta de 2px; abaixo de 640px cada linha vira bloco rotulado.
- **Exemplos interativos** (`request-example.tsx`): cada requisição em abas curl / Node.js / Python (escolha lembrada), gerada de um modelo único (`lib/request.ts`). O painel **Seus valores** (folha à direita, carvão no topo) preenche os exemplos; valores só em memória, segredos mascarados na tela e completos na cópia.
- **Reprodução do fluxo:** barra sob o diagrama com "Reproduzir fluxo" (pílula amarela), anterior/próximo, "Passo n de N" e a explicação do passo; a reprodução manda no destaque até "Voltar à leitura".
- **Ferramentas** (`tools.tsx`): moldura branca com faixa de título em papel e ícone dourado; resultado em faixa de veredito (ok = preto com ícone amarelo, limite = `brand-wash`, erro = vermelho terroso `#fbe9e6`/`#7a2116`).
- **IA:** "Copiar para IA" (pílula preta, ícone amarelo) e "Ver em Markdown" sob o título de cada página; arquivos `/llms.txt`, `/llms-full.txt` e `/md/*.md` gerados de `content/ai-docs.ts`.
