import type { MetadataRoute } from "next";
import { cargarCatalogo } from "@/lib/catalogo";
import { SITIO, urlProducto, urlSeccion } from "@/lib/sitio";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalogo = await cargarCatalogo();
  return [
    { url: SITIO, changeFrequency: "weekly", priority: 1 },
    { url: `${SITIO}/coleccion`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITIO}/llms.txt`, changeFrequency: "weekly", priority: 0.5 },
    ...catalogo.map((s) => ({ url: urlSeccion(s), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...catalogo.flatMap((s) =>
      s.productos.map((p) => ({ url: urlProducto(p), changeFrequency: "weekly" as const, priority: 0.7, images: p.fotos.slice(0, 1) })),
    ),
  ];
}
