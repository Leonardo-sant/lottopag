import type { Metadata } from "next";
import { Callout } from "@docs/components/callout";
import { CodeBlock } from "@docs/components/code-block";
import { CopyButton } from "@docs/components/copy-button";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { C, List, Section } from "@docs/components/section";
import { agentRules, aiPages, docsUrl } from "@docs/content/ai-docs";

export const metadata: Metadata = {
  title: "Integrar com IA",
  description: "llms.txt, Markdown por página e regras prontas para agentes de código integrarem a API Lottopag.",
};

const files = [
  { path: "/llms.txt", what: "Índice da documentação no padrão llms.txt, com um link por página." },
  { path: "/llms-full.txt", what: "A documentação inteira em um único arquivo Markdown." },
  ...aiPages.map((page) => ({ path: `/md/${page.slug}.md`, what: page.title })),
];

export default function Ia() {
  return (
    <DocPage
      href="/ia/"
      title="Integrar com IA"
      lead={
        <p>
          Assistentes e agentes de código acertam mais quando leem a documentação certa. Esta página reúne a documentação em
          Markdown, pronta para colar no contexto, e as regras que o agente precisa seguir para não errar com dinheiro real.
        </p>
      }
      outline={[
        { anchor: "arquivos", label: "Arquivos para assistentes" },
        { anchor: "copiar", label: "Copiar uma página" },
        { anchor: "regras", label: "Regras para agentes de código" },
        { anchor: "onde-colar", label: "Onde colar as regras" },
        { anchor: "cuidados", label: "Cuidados" },
      ]}
    >
      <Section id="arquivos" title="Arquivos para assistentes">
        <p>
          Passe a URL para o assistente ler, ou baixe o arquivo e anexe à conversa. <C>/llms-full.txt</C> é o caminho mais
          curto: tem todas as páginas em um arquivo só.
        </p>
        <ul className="mt-6 max-w-[760px] divide-y divide-rule border-t-2 border-b border-ink border-b-rule">
          {files.map((file, index) => (
            <li key={file.path} className={`flex items-center gap-3 py-2.5 ${index > 1 ? "pl-4" : ""}`}>
              <span className="min-w-0 flex-1">
                <a href={file.path} className="font-mono text-[0.8125rem]">
                  {file.path}
                </a>
                <span className="block text-[0.8125rem] text-ink-muted">{file.what}</span>
              </span>
              <CopyButton text={`${docsUrl}${file.path}`} surface="light" label={`Copiar URL de ${file.path}`} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="copiar" title="Copiar uma página">
        <p>
          Cada página de fluxo, operação e referência tem, abaixo do título, o botão <strong className="font-semibold">Copiar para IA</strong>: ele copia a
          versão em Markdown daquela página, com rotas, regras e exemplos. Cole na conversa junto com a sua pergunta, por
          exemplo: “usando esta documentação, escreva a função que prepara e confirma um pagamento Pix em Python”.
        </p>
      </Section>

      <Section id="regras" title="Regras para agentes de código">
        <p>
          Cole este trecho no arquivo de instruções do seu repositório. O agente passa a consultar a documentação e a
          respeitar as regras de segurança da integração em todo código que gerar.
        </p>
        <CodeBlock lang="markdown" title="AGENTS.md · trecho da API Lottopag" code={agentRules} />
      </Section>

      <Section id="onde-colar" title="Onde colar as regras">
        <DocTable
          columns={["Ferramenta", "Arquivo"]}
          rows={[
            ["Claude Code", <><C>CLAUDE.md</C> na raiz do repositório</>],
            ["Cursor", <><C>AGENTS.md</C> na raiz ou <C>.cursor/rules/lottopag.mdc</C></>],
            ["GitHub Copilot", <C key="c">.github/copilot-instructions.md</C>],
            ["Codex e outros agentes", <><C>AGENTS.md</C> na raiz do repositório</>],
          ]}
        />
        <p>Se o arquivo já existir, acrescente o trecho ao final, como uma seção própria.</p>
      </Section>

      <Section id="cuidados" title="Cuidados">
        <List
          items={[
            <>Nunca cole <C>client_secret</C>, <C>access_token</C> ou <C>signingSecret</C> reais na conversa com o assistente.</>,
            <>Revise todo código que chama a confirmação de pagamento antes de rodar: ela envia dinheiro real.</>,
            <>Teste o código gerado em homologação, com a conta e os destinos combinados com a Lottopag.</>,
          ]}
        />
        <Callout tone="money" title="O agente não decide pagamentos">
          <p>
            As regras pedem uma etapa explícita de aprovação antes de <span className="font-mono text-white">/confirm</span>.
            Mantenha essa etapa no seu sistema, mesmo que o agente sugira automatizá-la.
          </p>
        </Callout>
      </Section>
    </DocPage>
  );
}
