import { cargarCatalogo } from "@/lib/catalogo";
import { catalogoEnJson } from "@/lib/sitio";

/* The public catalog as JSON: sections, products, prices in COP and each product's WhatsApp order link. */
export const revalidate = 60;

export async function GET() {
  return Response.json(catalogoEnJson(await cargarCatalogo()), {
    headers: { "Access-Control-Allow-Origin": "*" },
  });
}
