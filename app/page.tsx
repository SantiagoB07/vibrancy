import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PARA_AGENTES } from "@/lib/sitio";
import { cargarCatalogo } from "@/lib/catalogo";
import { BotonEnlace } from "@/components/sistema/boton";
import { Escenario, TarjetaSeccion } from "@/components/sistema/catalogo";
import { cn } from "@/lib/utils";
import { Revelar } from "@/components/sistema/movimiento";

export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/", types: PARA_AGENTES } };

/*
 * The story between the brand and the catalog: three chapters, one line each, told with the
 * pieces themselves. `foto` is a product slug; its first photo illustrates the chapter.
 */
const CAPITULOS = [
  { titulo: "Un nombre. Una fecha. Una foto.", linea: "Lo que quieres recordar, hecho pieza.", foto: "relicario" },
  { titulo: "Grabado a mano.", linea: "En acero o plata, en Colombia.", foto: "llavero-placa-militar-1-dije" },
  { titulo: "Listo para regalar.", linea: "En 2 días hábiles. Envío gratis en Bogotá y Soacha.", foto: "dije-sobre" },
];

const COLGANTES = [
  { slug: "dije-corazon", nombre: "Dije corazón", caida: "" },
  { slug: "dije-ovalado", nombre: "Dije ovalado", caida: "translate-y-6 md:translate-y-10" },
  { slug: "dije-circular", nombre: "Dije circular", caida: "" },
];

export default async function Inicio() {
  const secciones = await cargarCatalogo();
  const fotoDe = (slug: string) => secciones.flatMap((s) => s.productos).find((p) => p.slug === slug)?.fotos[0];
  return (
    <>
      {/* Hero: three engraved pieces hang from the top of the page, then one line. */}
      <section className="overflow-hidden pt-14 pb-20 text-center md:pt-12 md:pb-28">
        <div className="mx-auto grid max-w-[1180px] grid-cols-3 items-start">
          {COLGANTES.map((c) => {
            const foto = fotoDe(c.slug);
            return (
              foto && (
                <Link key={c.slug} href={`/producto/${c.slug}`} aria-label={c.nombre} className={cn("relative aspect-square", c.caida)}>
                  <Image
                    src={foto}
                    alt={c.nombre}
                    fill
                    priority
                    sizes="(min-width: 768px) 400px, 45vw"
                    className="object-contain object-top brightness-[1.08] contrast-[1.12] mix-blend-multiply [mask-image:radial-gradient(ellipse_58%_108%_at_50%_0%,black_72%,transparent_100%)]"
                  />
                </Link>
              )
            );
          })}
        </div>
        <h1 className="relative z-10 mt-6 px-5 text-[44px] leading-[1.02] font-medium tracking-[-0.035em] md:text-hero">Arte hecho con amor.</h1>
        <div className="mt-6 flex justify-center">
          <BotonEnlace href="/coleccion">Ver colección</BotonEnlace>
        </div>
      </section>

      {/* Story: image and one line per chapter, alternating sides on wide screens. */}
      <section className="mx-auto max-w-[1200px] space-y-24 px-5 py-24 md:space-y-36 md:px-8 md:py-36">
        {CAPITULOS.map((c, i) => (
          <div key={c.titulo} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
            <Revelar className={cn(i % 2 === 1 && "md:order-2")}>
              <Escenario src={fotoDe(c.foto)} nombre={c.titulo} sizes="(min-width: 768px) 560px, 100vw" className="aspect-square rounded-xl" />
            </Revelar>
            <Revelar escalon={1}>
              <h2 className="mt-3 max-w-[14ch] text-headline md:text-display">{c.titulo}</h2>
              <p className="mt-4 max-w-[32ch] text-body-lg text-tinta-2">{c.linea}</p>
            </Revelar>
          </div>
        ))}
      </section>

      {/* Sections: one card per kind of gift. */}
      <section className="mx-auto max-w-[1200px] px-5 pb-24 md:px-8 md:pb-32">
        <Revelar>
          <h2 className="mb-12 text-headline md:text-display">Encuentra la tuya.</h2>
        </Revelar>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {secciones.map((s, i) => (
            <Revelar key={s.slug} escalon={i % 3}>
              <TarjetaSeccion seccion={s} prioridad={i < 3} />
            </Revelar>
          ))}
        </div>
      </section>
    </>
  );
}
