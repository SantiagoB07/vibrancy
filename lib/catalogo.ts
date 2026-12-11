import { cache } from "react";
import { createClient } from "@supabase/supabase-js";

/*
 * Everything Vibrancy sells, by section. The catalog lives in Supabase (catalogo_secciones and
 * catalogo_productos, see supabase/catalogo.sql) and is edited from /admin/catalogo, so a price, a
 * text or a photo changes without a deploy. Sales commissions and internal conditions never go
 * here: these tables are public.
 */

export interface Adicional {
  nombre: string;
  precio: number;
}

export interface Producto {
  id: number;
  slug: string;
  seccion: string;
  nombre: string;
  precio: number;
  /** One short line under the name, e.g. who it is for. */
  detalle: string | null;
  /** What comes in the box. */
  incluye: string[];
  /** A product-specific extra, said in one sentence. */
  nota: string | null;
  /** Photos on lino background; the first is the cover. */
  fotos: string[];
  orden: number;
  visible: boolean;
}

export interface Seccion {
  slug: string;
  /** Short name for menus and labels. */
  nombre: string;
  /** Page title, six words or fewer. */
  titulo: string;
  frase: string;
  adicionales: Adicional[];
  orden: number;
  productos: Producto[];
}

export const BUCKET_CATALOGO = "catalogo";

const publico = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!, {
    auth: { persistSession: false },
  });

/** Joins sections and products in display order. Used by the store and by the admin. */
export function armarCatalogo(secciones: Omit<Seccion, "productos">[], productos: Producto[]): Seccion[] {
  return [...secciones]
    .sort((a, b) => a.orden - b.orden)
    .map((s) => ({
      ...s,
      adicionales: Array.isArray(s.adicionales) ? s.adicionales : [],
      productos: productos.filter((p) => p.seccion === s.slug).sort((a, b) => a.orden - b.orden || a.id - b.id),
    }));
}

/** The public catalog: visible products only, empty sections left out. Once per request. */
export const cargarCatalogo = cache(async (): Promise<Seccion[]> => {
  const supabase = publico();
  const [{ data: secciones, error: e1 }, { data: productos, error: e2 }] = await Promise.all([
    supabase.from("catalogo_secciones").select("*"),
    supabase.from("catalogo_productos").select("*").eq("visible", true),
  ]);
  if (e1 || e2) console.error("No se pudo leer el catálogo:", e1 ?? e2);
  return armarCatalogo(secciones ?? [], productos ?? []).filter((s) => s.productos.length);
});

export const seccionPorSlug = (catalogo: Seccion[], slug: string) => catalogo.find((s) => s.slug === slug);

export function productoPorSlug(catalogo: Seccion[], slug: string) {
  for (const seccion of catalogo) {
    const producto = seccion.productos.find((p) => p.slug === slug);
    if (producto) return { producto, seccion };
  }
  return undefined;
}

/** Old product ids (Supabase products table) and where each one lives now, so shared links keep working. */
export const PRODUCTOS_VIEJOS: Record<string, string> = {
  "1": "/producto/relicario",
  "2": "/producto/relicario",
  "3": "/coleccion/llaveros",
  "4": "/producto/dije-girasol",
  "5": "/coleccion",
  "6": "/producto/dije-sobre",
};

/** The section's cover: its first product with a photo. */
export const portadaDe = (s: Seccion) => s.productos.find((p) => p.fotos.length)?.fotos[0];

export const desdeDe = (s: Seccion) => Math.min(...s.productos.map((p) => p.precio));

export const precio = (n: number) => `$ ${new Intl.NumberFormat("es-CO").format(n)}`;

/** "Dije corazón partido" → "dije-corazon-partido". */
export const aSlug = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\+/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Delivery and shipping, as the customer needs to read them before writing. */
export const ENTREGA = [
  { titulo: "Listo en 2 días hábiles", detalle: "Como mínimo, porque cada pieza se hace a mano." },
  { titulo: "Envío gratis en Bogotá y Soacha", detalle: "Te lo llevamos sin costo." },
  { titulo: "Envíos a toda Colombia", detalle: "Con un anticipo de $ 15.000 que se descuenta del total, más el valor del envío." },
];
