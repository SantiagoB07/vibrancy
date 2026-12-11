import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Producto } from "@/lib/catalogo";
import { borrarProducto } from "../acciones";
import { FormProducto } from "../formularios";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ seccion?: string; creado?: string }>;
};

/* One product's form. /admin/catalogo/nuevo opens it empty. */
export default async function EditarProducto({ params, searchParams }: Props) {
  const { id } = await params;
  const { seccion, creado } = await searchParams;
  const nuevo = id === "nuevo";
  const supabase = await createClient();

  const [{ data: secciones }, { data: producto }] = await Promise.all([
    supabase.from("catalogo_secciones").select("slug, nombre").order("orden"),
    nuevo
      ? Promise.resolve({ data: null })
      : supabase.from("catalogo_productos").select("*").eq("id", Number(id)).maybeSingle<Producto>(),
  ]);
  if (!nuevo && !producto) notFound();

  return (
    <>
      <Link href="/admin/catalogo" className="text-caption text-tinta-3 hover:text-tinta">
        ‹ Catálogo
      </Link>
      <div className="mt-3 mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-headline md:text-display">{producto ? `${producto.nombre}.` : "Nuevo producto."}</h1>
        {producto && (
          <a
            href={`/producto/${producto.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-body text-granate hover:text-granate-hover"
          >
            Ver en la tienda ›
          </a>
        )}
      </div>
      {creado && <p className="-mt-6 mb-8 text-caption text-tinta-2">Producto creado. Ya puedes subirle fotos.</p>}

      <FormProducto key={producto?.id ?? "nuevo"} producto={producto ?? undefined} secciones={secciones ?? []} seccionInicial={seccion} />

      {producto && (
        <form action={borrarProducto} className="mt-16 border-t border-neutro-borde pt-8">
          <input type="hidden" name="id" value={producto.id} />
          <p className="text-body text-tinta-2">Borrar quita el producto y sus fotos. Si solo quieres esconderlo, desmarca “Visible”.</p>
          <button className="mt-4 text-body text-error hover:underline">Borrar producto</button>
        </form>
      )}
    </>
  );
}
