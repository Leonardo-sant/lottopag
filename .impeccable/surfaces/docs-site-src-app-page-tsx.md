---
version: 1
slug: "docs-site-src-app-page-tsx"
primary_target: "docs-site/src/app/page.tsx"
related_targets: []
---

Scope: portal de documentação da API (docs.lottopag.com), app estático separado em docs-site/. Mode: Read.
Audience: desenvolvedores e times técnicos de clientes já credenciados. Job: integrar do primeiro token à conciliação Pix. Source: guia "LPAG External Banking API" (PDF, 01/12/2026), reescrito em voz oficial (sem ressalvas internas, sem lacunas, sem nome de provedor; URL base real mantida).

## Direction contract

THESIS: a documentação é lida como fluxos, não como lista de endpoints. Cada fluxo abre com um diagrama de sequência (Sua aplicação · API Lottopag · Seu webhook) e cada passo leva à rota; recusa o portal genérico de três colunas com cards de "Getting started".

OWN-WORLD: mundo Lottopag herdado. Barra superior carvão com logotipo negativo, leitura em papel #F7F7F5, painéis de código carvão #0E0E10 com amarelo #F2B70C para strings e rota ativa. Métodos HTTP como etiquetas de extrato, réguas finas, régua forte de 2px abrindo cada rota, numerais tabulares, Instrument Sans + mono só em código.

STORY: o leitor entende o caminho (configurar → autenticar → operar → acompanhar), encontra a rota do passo em que está, copia o curl e sabe o que não fazer com dinheiro real.

FIRST VIEWPORT: barra carvão com busca (Ctrl K); sidebar de fluxos à esquerda; título do fluxo e uma frase; diagrama de sequência em largura total da coluna com passos numerados clicáveis. Na direita (≥1280px) o mini-diagrama fixo serve de sumário: passo atual aceso em amarelo durante a rolagem.

FORM: surface seed 695d75aa, carta 6 (fluxos com diagrama de sequência), escolhida pelo usuário.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
