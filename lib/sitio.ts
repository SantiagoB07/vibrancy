import { ENTREGA, precio, type Producto, type Seccion } from "@/lib/catalogo";
import { BRAND, CONTACT, enlaceWhatsApp, SOCIAL_LINKS } from "@/lib/constants";

/*
 * The store as agents read it. Every machine-readable view (llms.txt, catalogo.json, schema.org
 * JSON-LD, sitemap) is built here from the same catalog the pages show, so a price changed in the
 * admin changes everywhere at once.
 */

/** The canonical address. Preview deployments still point agents and search engines here. */
export const SITIO = "https://www.vibrancyaccesorios.com";

/** Links every page carries in <head> to the machine-readable catalog. */
export const PARA_AGENTES = { "text/markdown": "/llms.txt", "application/json": "/catalogo.json" };

export const urlSeccion = (s: Pick<Seccion, "slug">) => `${SITIO}/coleccion/${s.slug}`;
export const urlProducto = (p: Pick<Producto, "slug">) => `${SITIO}/producto/${p.slug}`;

/** The WhatsApp message a person (or an agent acting for one) sends to order a product. */
export const mensajePedido = (p: Pick<Producto, "nombre" | "precio">) =>
  `Hola, quiero personalizar esta pieza: ${p.nombre} (${precio(p.precio)}).`;

export const COMO_PEDIR = [
  "La web es un catálogo: no hay carrito ni pago en línea.",
  `Cada pieza se personaliza y se paga por WhatsApp con Vibrancy (${CONTACT.PHONE}).`,
  "Para pedir, abre el enlace de WhatsApp del producto: ya trae escrito el producto y su precio.",
  "En el chat se acuerda el grabado (nombre, fecha, frase o foto), el metal cuando aplica, el pago y el envío.",
];

/* ---------- llms.txt ---------- */

export function catalogoEnMarkdown(catalogo: Seccion[]) {
  const l: string[] = [];
  l.push(`# ${BRAND.NAME}`, "");
  l.push(
    `> Joyería, llaveros y regalos personalizados en acero y plata, grabados a mano en Colombia. ${BRAND.TAGLINE}. Precios en pesos colombianos (COP).`,
    "",
  );
  l.push("## Cómo pedir", "", ...COMO_PEDIR.map((x) => `- ${x}`), "");
  l.push(`- WhatsApp: ${enlaceWhatsApp()}`);
  l.push(`- Formato del enlace con mensaje: https://wa.me/${CONTACT.WHATSAPP_NUMBER}?text=<mensaje codificado en URL>`);
  l.push(`- Correo: ${CONTACT.EMAIL}`, `- Instagram: ${SOCIAL_LINKS.INSTAGRAM}`, "");
  l.push("## Entrega y envíos", "", ...ENTREGA.map((e) => `- ${e.titulo}. ${e.detalle}`), "");
  l.push("## Datos para máquinas", "");
  l.push(`- Catálogo en JSON: ${SITIO}/catalogo.json`, `- Mapa del sitio: ${SITIO}/sitemap.xml`, "");

  for (const s of catalogo) {
    l.push(`## ${s.nombre}`, "", `${s.frase} Página: ${urlSeccion(s)}`, "");
    for (const p of s.productos) {
      const extra = [p.detalle, p.incluye.length ? `Incluye: ${p.incluye.join(", ")}.` : "", p.nota]
        .filter(Boolean)
        .join(" ");
      l.push(`- [${p.nombre}](${urlProducto(p)}): ${precio(p.precio)} COP.${extra ? ` ${extra}` : ""} Pedir: ${enlaceWhatsApp(mensajePedido(p))}`);
    }
    if (s.adicionales.length)
      l.push("", `Adicionales de ${s.nombre.toLowerCase()}: ${s.adicionales.map((a) => `${a.nombre} ${precio(a.precio)}`).join("; ")}.`);
    l.push("");
  }
  return l.join("\n");
}

/* ---------- catalogo.json ---------- */

export function catalogoEnJson(catalogo: Seccion[]) {
  return {
    tienda: BRAND.NAME,
    url: SITIO,
    moneda: "COP",
    como_pedir: COMO_PEDIR,
    whatsapp: { numero: `+${CONTACT.WHATSAPP_NUMBER}`, enlace: enlaceWhatsApp() },
    entrega: ENTREGA,
    actualizado: new Date().toISOString(),
    secciones: catalogo.map((s) => ({
      slug: s.slug,
      nombre: s.nombre,
      descripcion: s.frase,
      url: urlSeccion(s),
      adicionales: s.adicionales,
      productos: s.productos.map((p) => ({
        slug: p.slug,
        nombre: p.nombre,
        precio: p.precio,
        detalle: p.detalle,
        incluye: p.incluye,
        nota: p.nota,
        fotos: p.fotos,
        url: urlProducto(p),
        pedir_por_whatsapp: enlaceWhatsApp(mensajePedido(p)),
      })),
    })),
  };
}

/* ---------- schema.org JSON-LD ---------- */

export const tiendaLd = () => ({
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": `${SITIO}/#tienda`,
  name: BRAND.NAME,
  slogan: BRAND.TAGLINE,
  description: "Joyería, llaveros y regalos personalizados en acero y plata, grabados a mano en Colombia.",
  url: SITIO,
  logo: `${SITIO}/images/vibrancy-logo.png`,
  image: `${SITIO}/images/vibrancy-logo.png`,
  telephone: CONTACT.PHONE,
  email: CONTACT.EMAIL,
  currenciesAccepted: "COP",
  areaServed: { "@type": "Country", name: "Colombia" },
  sameAs: [SOCIAL_LINKS.INSTAGRAM],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    telephone: CONTACT.PHONE,
    url: enlaceWhatsApp(),
    availableLanguage: "es",
  },
});

export const productoLd = (p: Producto, s: Seccion) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": `${urlProducto(p)}#producto`,
  name: p.nombre,
  description: [p.detalle, s.frase, p.incluye.length ? `Incluye: ${p.incluye.join(", ")}.` : "", p.nota].filter(Boolean).join(" "),
  url: urlProducto(p),
  sku: p.slug,
  category: s.nombre,
  image: p.fotos.length ? p.fotos : undefined,
  brand: { "@type": "Brand", name: "Vibrancy" },
  offers: {
    "@type": "Offer",
    url: urlProducto(p),
    price: p.precio,
    priceCurrency: "COP",
    availability: "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": `${SITIO}/#tienda` },
    areaServed: { "@type": "Country", name: "Colombia" },
  },
  ...(s.adicionales.length && {
    isRelatedTo: s.adicionales.map((a) => ({
      "@type": "Product",
      name: a.nombre,
      offers: { "@type": "Offer", price: a.precio, priceCurrency: "COP" },
    })),
  }),
});

export const listaLd = (nombre: string, url: string, productos: Producto[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: nombre,
  url,
  numberOfItems: productos.length,
  itemListElement: productos.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: urlProducto(p),
    name: p.nombre,
  })),
});

export const migasLd = (migas: { nombre: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: migas.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.nombre, item: m.url })),
});
