import { cargarCatalogo } from "@/lib/catalogo";
import { catalogoEnMarkdown } from "@/lib/sitio";

/* https://llmstxt.org: the whole store in plain Markdown, for language models and agents. */
export const revalidate = 60;

export async function GET() {
  return new Response(catalogoEnMarkdown(await cargarCatalogo()), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*" },
  });
}
