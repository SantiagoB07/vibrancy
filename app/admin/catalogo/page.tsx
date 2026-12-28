import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { armarCatalogo, precio } from "@/lib/catalogo";
import { cn } from "@/lib/utils";
import { cambiarVisible } from "./acciones";

const haceDias = (dias: number) => new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString();

/*
 * The catalog as the shop sells it: section by section, every product with its cover, price and
 * whether the store shows it. Tapping a product opens its form.
 */
export default async function AdminCatalogo({ searchParams }: { searchParams: Promise<{ borrado?: string }> }) {
  const { borrado } = await searchParams;
  const supabase = await createClient();
  const hace30Dias = haceDias(30);
  const [{ data: secciones, error }, { data: productos }, { data: clics }] = await Promise.all([
    supabase.from("catalogo_secciones").select("*"),
    supabase.from("catalogo_productos").select("*"),
    supabase.from("catalogo_clics").select("producto").gte("creado", hace30Dias).limit(10000),
  ]);

  if (error)
    return (
      <p className="text-body-lg text-tinta-2">
        No se pudo leer el catálogo: {error.message}. Revisa que <code>supabase/catalogo.sql</code> se haya corrido.
      </p>
    );

  const catalogo = armarCatalogo(secciones ?? [], productos ?? []);
  const total = productos?.length ?? 0;
  const sinFoto = productos?.filter((p) => !p.fotos?.length).length ?? 0;
  // WhatsApp clicks in the last 30 days, per product slug ("" = from the home page).
  const clicsPor = new Map<string, number>();
  for (const c of clics ?? []) clicsPor.set(c.producto ?? "", (clicsPor.get(c.producto ?? "") ?? 0) + 1);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-headline md:text-display">Catálogo.</h1>
          <p className="mt-2 text-body text-tinta-2">
            {total} productos · {sinFoto} sin foto
            {clics && ` · ${clics.length} clics a WhatsApp en 30 días`}
          </p>
        </div>
        <Link
          href="/admin/catalogo/nuevo"
          className="inline-flex h-12 items-center rounded-full bg-granate px-7 text-body font-medium text-blanco transition-colors duration-(--duracion-rapida) hover:bg-granate-hover"
        >
          Nuevo producto
        </Link>
      </div>
      {borrado && <p className="mt-6 text-caption text-tinta-2">Producto borrado.</p>}

      <nav className="mt-8 flex flex-wrap gap-2">
        {catalogo.map((s) => (
          <a
            key={s.slug}
            href={`#${s.slug}`}
            className="rounded-full px-4 py-2 text-caption text-tinta-2 shadow-[inset_0_0_0_1px_var(--neutro-borde)] hover:bg-neutro-hover"
          >
            {s.nombre} <span className="text-tinta-3 tabular-nums">{s.productos.length}</span>
          </a>
        ))}
      </nav>

      {catalogo.map((s) => (
        <section key={s.slug} id={s.slug} className="scroll-mt-20 pt-14">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-title">{s.nombre}</h2>
            <div className="flex gap-5 text-caption">
              <Link href={`/admin/catalogo/seccion/${s.slug}`} className="text-tinta-2 hover:text-tinta">
                Editar sección
              </Link>
              <Link href={`/admin/catalogo/nuevo?seccion=${s.slug}`} className="text-granate hover:text-granate-hover">
                + Producto
              </Link>
            </div>
          </div>
          <ul className="mt-4 divide-y divide-neutro-borde border-y border-neutro-borde">
            {s.productos.map((p) => (
              <li key={p.id} className="flex items-center gap-4 py-3">
                <Link href={`/admin/catalogo/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4 rounded-md hover:bg-neutro-hover">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-lino">
                    {p.fotos[0] ? (
                      <Image src={p.fotos[0]} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-darken brightness-[1.04]" />
                    ) : (
                      <span className="grid size-full place-items-center text-[10px] text-tinta-3">Sin foto</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-body", !p.visible && "text-tinta-3")}>{p.nombre}</span>
                    <span className="block text-caption text-tinta-3">
                      {p.fotos.length} foto{p.fotos.length === 1 ? "" : "s"}
                      {!p.visible && " · Oculto"}
                      {clicsPor.has(p.slug) && ` · ${clicsPor.get(p.slug)} clics`}
                    </span>
                  </span>
                  <span className="shrink-0 text-body tabular-nums">{precio(p.precio)}</span>
                </Link>
                <form action={cambiarVisible}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="visible" value={p.visible ? "0" : "1"} />
                  <button className="w-16 text-right text-caption text-tinta-2 hover:text-tinta">
                    {p.visible ? "Ocultar" : "Mostrar"}
                  </button>
                </form>
              </li>
            ))}
            {!s.productos.length && <li className="py-4 text-caption text-tinta-3">Sin productos. La tienda no muestra esta sección.</li>}
          </ul>
        </section>
      ))}
    </>
  );
}
