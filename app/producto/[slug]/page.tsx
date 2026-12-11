import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cargarCatalogo, ENTREGA, precio, productoPorSlug, PRODUCTOS_VIEJOS } from "@/lib/catalogo";
import { CONTACT, enlaceWhatsApp } from "@/lib/constants";
import { BotonEnlace } from "@/components/sistema/boton";
import { Entrega, Escenario, GrillaProductos } from "@/components/sistema/catalogo";
import { Revelar } from "@/components/sistema/movimiento";
import { DatosEstructurados } from "@/components/sistema/datos-estructurados";
import { mensajePedido, migasLd, PARA_AGENTES, productoLd, SITIO, urlProducto, urlSeccion } from "@/lib/sitio";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;
export const generateStaticParams = async () =>
  (await cargarCatalogo()).flatMap((s) => s.productos.map((p) => ({ slug: p.slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hallado = productoPorSlug(await cargarCatalogo(), (await params).slug);
  if (!hallado) return {};
  const { producto, seccion } = hallado;
  return {
    title: producto.nombre,
    description: `${producto.nombre}, ${precio(producto.precio)}. ${seccion.frase}`,
    alternates: { canonical: `/producto/${producto.slug}`, types: PARA_AGENTES },
    openGraph: { title: `${producto.nombre} · Vibrancy`, images: producto.fotos.slice(0, 1), url: urlProducto(producto) },
  };
}

export default async function PaginaProducto({ params }: Props) {
  const { slug } = await params;
  // Links shared before the new catalog used numeric ids.
  if (PRODUCTOS_VIEJOS[slug]) permanentRedirect(PRODUCTOS_VIEJOS[slug]);
  const hallado = productoPorSlug(await cargarCatalogo(), slug);
  if (!hallado) notFound();
  const { producto, seccion } = hallado;
  const hermanos = seccion.productos.filter((p) => p.slug !== producto.slug).slice(0, 4);
  const [portada, ...resto] = producto.fotos;

  return (
    <>
      <DatosEstructurados
        datos={[
          productoLd(producto, seccion),
          migasLd([
            { nombre: "Colección", url: `${SITIO}/coleccion` },
            { nombre: seccion.nombre, url: urlSeccion(seccion) },
            { nombre: producto.nombre, url: urlProducto(producto) },
          ]),
        ]}
      />
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 pt-20 pb-24 md:grid-cols-[1.15fr_1fr] md:gap-16 md:px-8 md:pt-28">
        <div className="md:sticky md:top-20 md:self-start">
          <Escenario src={portada} nombre={producto.nombre} prioridad sizes="(min-width: 768px) 600px, 100vw" className="aspect-square rounded-xl" />
          {resto.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {resto.map((f) => (
                <Escenario key={f} src={f} nombre={producto.nombre} sizes="150px" className="aspect-square rounded-md" />
              ))}
            </div>
          )}
        </div>

        <div>
          <Link href={`/coleccion/${seccion.slug}`} className="text-caption text-tinta-3 hover:text-tinta">
            {seccion.nombre} ›
          </Link>
          <h1 className="mt-3 text-headline md:text-display">{producto.nombre}.</h1>
          {producto.detalle && <p className="mt-2 text-body-lg text-tinta-2">{producto.detalle}</p>}
          <p className="mt-6 text-title tabular-nums">{precio(producto.precio)}</p>

          {producto.incluye.length > 0 && (
            <div className="mt-8">
              <p className="text-caption text-tinta-3">Incluye</p>
              <ul className="mt-2 space-y-1.5 text-body">
                {producto.incluye.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          )}
          {producto.nota && <p className="mt-6 text-body text-tinta-2">{producto.nota}</p>}

          {seccion.adicionales.length > 0 && (
            <dl className="mt-8 divide-y divide-neutro-borde border-y border-neutro-borde">
              {seccion.adicionales.map((a) => (
                <div key={a.nombre} className="flex justify-between gap-6 py-3 text-body">
                  <dt className="text-tinta-2">{a.nombre}</dt>
                  <dd className="tabular-nums">{precio(a.precio)}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-10">
            <p className="max-w-[44ch] text-body text-tinta-2">
              Cuéntanos qué quieres grabar y te ayudamos a personalizarlo por WhatsApp.
            </p>
            <BotonEnlace
              href={enlaceWhatsApp(mensajePedido(producto))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6"
            >
              Personalizar por WhatsApp
            </BotonEnlace>
            <p className="mt-3 text-caption text-tinta-3">{CONTACT.PHONE}</p>
          </div>
        </div>
      </div>

      <section className="bg-lino">
        <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8">
          <Entrega items={ENTREGA} />
        </div>
      </section>

      {hermanos.length > 0 && (
        <section className="mx-auto max-w-[1200px] px-5 py-24 md:px-8">
          <Revelar className="mb-10 flex items-end justify-between gap-6">
            <h2 className="text-headline">Más de {seccion.nombre.toLowerCase()}.</h2>
            <Link href={`/coleccion/${seccion.slug}`} className="hidden shrink-0 text-body text-granate hover:text-granate-hover md:block">
              Ver todo ›
            </Link>
          </Revelar>
          <GrillaProductos productos={hermanos} />
        </section>
      )}
    </>
  );
}
