import { createClient } from "@supabase/supabase-js";
import { metalDeVariante, PIEZAS, type MetalId, type Pieza } from "@/lib/piezas";

export interface Variante {
  id: number;
  nombre: string;
  metal: MetalId;
  precio: number;
}

/** A piece as the store shows it: configuration from lib/piezas plus live data from Supabase. */
export interface PiezaViva extends Pieza {
  titulo: string;
  descripcion: string | null;
  precio: number;
  foto: string | null;
  variantes: Variante[];
  /** Add-ons with their Supabase id and price, keyed by addon_key. */
  extras: Record<string, { id: number; precio: number }>;
  /** Illustrations for a "diseno" step. */
  disenos: { nombre: string; url: string }[];
}

export async function cargarCatalogo(): Promise<PiezaViva[]> {
  // Public catalog data: no session needed, so pages stay static and revalidate (ISR).
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const bucketsDiseno = [...new Set(PIEZAS.flatMap((p) => p.pasos.flatMap((x) => (x.tipo === "diseno" ? [x.bucket] : []))))];
  const [{ data: productos, error }, { data: variantes }, { data: addons }, ...listas] = await Promise.all([
    supabase.from("products").select("id, title, description, price, img, status").eq("status", true),
    supabase
      .from("product_variants")
      .select("id, product_id, name, price_override, active")
      .eq("active", true)
      .order("id"),
    supabase.from("product_addons").select("id, product_id, addon_key, price, active").eq("active", true),
    ...bucketsDiseno.map((b) => supabase.storage.from(b).list(undefined, { limit: 100, sortBy: { column: "name", order: "asc" } })),
  ]);
  const disenosPorBucket = Object.fromEntries(
    bucketsDiseno.map((b, i) => [
      b,
      (listas[i]?.data ?? [])
        .filter((f) => f.name && !f.name.startsWith("."))
        .map((f) => ({ nombre: f.name, url: supabase.storage.from(b).getPublicUrl(f.name).data.publicUrl })),
    ]),
  );
  if (error) console.error("No se pudo leer el catálogo:", error);

  return PIEZAS.flatMap((pieza) => {
    const p = productos?.find((x) => x.id === pieza.id);
    if (!p) return [];
    return [
      {
        ...pieza,
        titulo: p.title,
        descripcion: p.description,
        precio: p.price,
        foto: p.img,
        variantes: (variantes ?? [])
          .filter((v) => v.product_id === pieza.id)
          .map((v) => ({ id: v.id, nombre: v.name, metal: metalDeVariante(v.name), precio: v.price_override ?? p.price })),
        extras: Object.fromEntries(
          (addons ?? []).filter((a) => a.product_id === pieza.id).map((a) => [a.addon_key, { id: a.id, precio: a.price }]),
        ),
        disenos: pieza.pasos.flatMap((x) => (x.tipo === "diseno" ? disenosPorBucket[x.bucket] ?? [] : [])),
      },
    ];
  });
}

export async function cargarPieza(id: number) {
  const catalogo = await cargarCatalogo();
  return { pieza: catalogo.find((p) => p.id === id), catalogo };
}
