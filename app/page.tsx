import type { Metadata } from "next";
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

export default async function Inicio() {
  const secciones = await cargarCatalogo();
  const fotoDe = (slug: string) => secciones.flatMap((s) => s.productos).find((p) => p.slug === slug)?.fotos[0];
  return (
    <>
      {/* Hero: the brand first, no single piece. The only motion that plays on load, and only once. */}
      <section className="bg-noche px-5 pt-28 pb-24 text-center text-tinta-inversa md:pt-36 md:pb-32">
        {/* The logo, painted in gold through its own shape. */}
        <div aria-hidden className="logo-vibrancy relative mx-auto mb-6 h-28 w-36 overflow-hidden md:h-36 md:w-[184px]">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--oro-claro),var(--oro)_55%,var(--oro-claro))]" />
          <span
            className="absolute inset-y-0 left-0 w-1/2 animate-brillar bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.7),transparent)]"
            style={{ animationDelay: "900ms" }}
          />
        </div>
        <h1
          className="mx-auto mt-3 max-w-[12ch] animate-revelar text-[44px] leading-[1.02] font-medium tracking-[-0.035em] md:text-hero"
          style={{ animationDelay: "300ms" }}
        >
          Arte hecho con amor.
        </h1>
        <div className="mt-8 flex animate-revelar justify-center" style={{ animationDelay: "480ms" }}>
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
              <p className="text-caption text-tinta-3 tabular-nums">0{i + 1}</p>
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
