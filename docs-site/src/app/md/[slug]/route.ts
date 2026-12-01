import { aiPages } from "@docs/content/ai-docs";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return aiPages.map((page) => ({ slug: `${page.slug}.md` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = aiPages.find((item) => `${item.slug}.md` === slug);
  if (!page) return new Response("Não encontrado", { status: 404 });
  return new Response(page.markdown, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
