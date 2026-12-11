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
}

export async function cargarCatalogo(): Promise<PiezaViva[]> {
  // Public catalog data: no session needed, so pages stay static and revalidate (ISR).
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const [{ data: productos, error }, { data: variantes }] = await Promise.all([
    supabase.from("products").select("id, title, description, price, img, status").eq("status", true),
    supabase
      .from("product_variants")
      .select("id, product_id, name, price_override, active")
      .eq("active", true)
      .order("id"),
  ]);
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
      },
    ];
  });
}

export async function cargarPieza(id: number) {
  const catalogo = await cargarCatalogo();
  return { pieza: catalogo.find((p) => p.id === id), catalogo };
}
