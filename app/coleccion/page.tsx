import type { Metadata } from "next";
import Link from "next/link";
import { cargarCatalogo } from "@/lib/catalogo";
import { GrillaProductos } from "@/components/sistema/catalogo";
import { DatosEstructurados } from "@/components/sistema/datos-estructurados";
import { listaLd, PARA_AGENTES, SITIO } from "@/lib/sitio";
import { Revelar } from "@/components/sistema/movimiento";

export const metadata: Metadata = {
  title: "Colección",
  description: "Todo lo que hace Vibrancy, por sección, con precios en pesos colombianos.",
  alternates: { canonical: "/coleccion", types: PARA_AGENTES },
};
export const revalidate = 60;

export default async function Coleccion() {
  const secciones = await cargarCatalogo();
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-32 pb-24 md:px-8 md:pt-40">
      <DatosEstructurados datos={listaLd("Colección Vibrancy", `${SITIO}/coleccion`, secciones.flatMap((s) => s.productos))} />
      <Revelar>
        <h1 className="text-display md:text-hero">Colección.</h1>
        <p className="mt-4 max-w-[44ch] text-body-lg text-tinta-2">
          Elige una pieza y personalízala con nosotros por WhatsApp.
        </p>
      </Revelar>

      {/* Section index: jump straight to a kind of gift. */}
      <nav className="mt-10 flex flex-wrap gap-2" aria-label="Secciones">
        {secciones.map((s) => (
          <a
            key={s.slug}
            href={`#${s.slug}`}
            className="rounded-full px-4 py-2 text-caption shadow-[inset_0_0_0_1px_var(--neutro-borde)] transition-colors duration-(--duracion-rapida) hover:bg-neutro-hover"
          >
            {s.nombre}
          </a>
        ))}
      </nav>

      {secciones.map((s) => (
        <section key={s.slug} id={s.slug} className="scroll-mt-24 pt-24">
          <Revelar className="mb-8 flex items-end justify-between gap-6">
            <div>
              <h2 className="text-headline">{s.titulo}</h2>
              <p className="mt-1 text-body text-tinta-2">{s.frase}</p>
            </div>
            <Link href={`/coleccion/${s.slug}`} className="hidden shrink-0 text-body text-granate hover:text-granate-hover md:block">
              Ver sección ›
            </Link>
          </Revelar>
          <GrillaProductos productos={s.productos} />
        </section>
      ))}
    </div>
  );
}
