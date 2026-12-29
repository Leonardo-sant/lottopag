import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@docs/components/callout";
import { DocPage } from "@docs/components/doc-page";
import { DocTable } from "@docs/components/doc-table";
import { List, Section } from "@docs/components/section";
import { faqGroups, faqNote, faqSummary } from "@docs/content/faq";

export const metadata: Metadata = {
  title: "FAQ: MED e operação Pix",
  description: "Perguntas frequentes sobre o MED, chaves Pix inválidas, bloqueios temporários e boas práticas operacionais.",
};

export default function Faq() {
  return (
    <DocPage
      href="/faq/"
      title="FAQ: MED e operação Pix"
      lead={
        <p>
          Respostas sobre o Mecanismo Especial de Devolução, o envio de chaves Pix inválidas e as boas práticas para evitar
          bloqueios nas requisições.
        </p>
      }
      outline={[
        { anchor: "resumo", label: "Resumo operacional" },
        ...faqGroups.map((group) => ({ anchor: group.id, label: group.title })),
      ]}
    >
      <Section id="resumo" title="Resumo operacional">
        <DocTable columns={faqSummary.columns} rows={faqSummary.rows} />
        <Callout title="Sobre os prazos">
          <p>{faqNote}</p>
        </Callout>
      </Section>

      {faqGroups.map((group) => (
        <Section key={group.id} id={group.id} title={group.title}>
          {group.questions.map((item) => (
            <div key={item.id} id={item.id}>
              <h3 className="mt-9 text-[1.0625rem] font-semibold text-ink">
                <a href={`#${item.id}`} data-plain className="group">
                  {item.question}
                  <span aria-hidden className="ml-2 text-mist opacity-0 transition-opacity group-hover:opacity-100">
                    #
                  </span>
                </a>
              </h3>
              {item.answer.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {item.items && <List items={item.items} />}
              {item.table && <DocTable columns={item.table.columns} rows={item.table.rows} />}
              {item.after && <p>{item.after}</p>}
              {item.link && (
                <p>
                  <Link href={item.link.href}>{item.link.label}</Link>
                </p>
              )}
            </div>
          ))}
        </Section>
      ))}
    </DocPage>
  );
}
