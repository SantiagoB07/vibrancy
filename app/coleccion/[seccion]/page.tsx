import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cargarCatalogo, precio, seccionPorSlug } from "@/lib/catalogo";
import { GrillaProductos } from "@/components/sistema/catalogo";
import { Revelar } from "@/components/sistema/movimiento";
import { DatosEstructurados } from "@/components/sistema/datos-estructurados";
import { listaLd, migasLd, PARA_AGENTES, SITIO, urlSeccion } from "@/lib/sitio";

type Props = { params: Promise<{ seccion: string }> };

export const revalidate = 60;
export const generateStaticParams = async () => (await cargarCatalogo()).map((s) => ({ seccion: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = seccionPorSlug(await cargarCatalogo(), (await params).seccion);
  return s ? { title: s.nombre, description: s.frase, alternates: { canonical: `/coleccion/${s.slug}`, types: PARA_AGENTES } } : {};
}

export default async function PaginaSeccion({ params }: Props) {
  const catalogo = await cargarCatalogo();
  const s = seccionPorSlug(catalogo, (await params).seccion);
  if (!s) notFound();

  return (
    <>
      <DatosEstructurados
        datos={[
          listaLd(s.nombre, urlSeccion(s), s.productos),
          migasLd([
            { nombre: "Colección", url: `${SITIO}/coleccion` },
            { nombre: s.nombre, url: urlSeccion(s) },
          ]),
        ]}
      />
      <div className="mx-auto max-w-[1200px] px-5 pt-32 pb-24 md:px-8 md:pt-40">
        <Revelar>
          <Link href="/coleccion" className="text-caption text-tinta-3 hover:text-tinta">
            Colección ›
          </Link>
          <h1 className="mt-3 text-display md:text-hero">{s.titulo}</h1>
        </Revelar>

        <GrillaProductos productos={s.productos} className="mt-14" />

        {s.adicionales.length > 0 && (
          <Revelar className="mt-16 border-t border-neutro-borde pt-8">
            <h2 className="text-title">Adicionales.</h2>
            <dl className="mt-4 max-w-[520px] divide-y divide-neutro-borde">
              {s.adicionales.map((a) => (
                <div key={a.nombre} className="flex justify-between gap-6 py-3 text-body">
                  <dt className="text-tinta-2">{a.nombre}</dt>
                  <dd>{precio(a.precio)}</dd>
                </div>
              ))}
            </dl>
          </Revelar>
        )}
      </div>
    </>
  );
}
