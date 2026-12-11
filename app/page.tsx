import type { Metadata } from "next";
import Link from "next/link";
import { PARA_AGENTES } from "@/lib/sitio";
import { cargarCatalogo, ENTREGA } from "@/lib/catalogo";
import { enlaceWhatsApp } from "@/lib/constants";
import { BotonEnlace } from "@/components/sistema/boton";
import { Entrega, TarjetaSeccion } from "@/components/sistema/catalogo";
import { Revelar } from "@/components/sistema/movimiento";

const pasos = [
  { n: "1", t: "Elige la pieza.", d: "Dijes, llaveros, esclavas, argollas, combos y más, en acero o en plata." },
  { n: "2", t: "Escríbenos por WhatsApp.", d: "Cuéntanos qué quieres grabar: un nombre, una fecha, una foto." },
  { n: "3", t: "La hacemos para ti.", d: "La grabamos a mano en Colombia y te la enviamos." },
];

export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/", types: PARA_AGENTES } };

export default async function Inicio() {
  const secciones = await cargarCatalogo();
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
        <p
          className="animate-revelar bg-[linear-gradient(90deg,var(--oro-claro),var(--oro))] bg-clip-text text-body-lg font-medium text-transparent"
          style={{ animationDelay: "300ms" }}
        >
          Vibrancy Accesorios
        </p>
        <h1
          className="mx-auto mt-3 max-w-[12ch] animate-revelar text-[44px] leading-[1.02] font-medium tracking-[-0.035em] md:text-hero"
          style={{ animationDelay: "420ms" }}
        >
          Arte hecho con amor.
        </h1>
        <p
          className="mx-auto mt-5 max-w-[40ch] animate-revelar text-body-lg text-tinta-inversa-2 md:text-[20px]"
          style={{ animationDelay: "540ms" }}
        >
          Joyería, llaveros y regalos personalizados, grabados en Colombia.
        </p>
        <div className="mt-8 flex animate-revelar items-center justify-center gap-6" style={{ animationDelay: "660ms" }}>
          <BotonEnlace href="/coleccion">Ver colección</BotonEnlace>
          <a
            href={enlaceWhatsApp("Hola, quiero personalizar un regalo.")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-body text-oro-claro transition-colors duration-(--duracion-rapida) hover:text-tinta-inversa"
          >
            Escribir por WhatsApp ›
          </a>
        </div>
      </section>

      {/* Sections: what Vibrancy makes, one card per kind of gift. */}
      <section className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
        <Revelar className="mb-12 flex items-end justify-between gap-6">
          <h2 className="text-headline md:text-display">Encuentra su regalo.</h2>
          <Link href="/coleccion" className="hidden shrink-0 text-body text-granate hover:text-granate-hover md:block">
            Ver todo ›
          </Link>
        </Revelar>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {secciones.map((s, i) => (
            <Revelar key={s.slug} escalon={i % 3}>
              <TarjetaSeccion seccion={s} prioridad={i < 3} />
            </Revelar>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-lino">
        <div className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
          <Revelar>
            <h2 className="max-w-[16ch] text-headline md:text-display">Así nace tu pieza.</h2>
          </Revelar>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {pasos.map((p, i) => (
              <Revelar key={p.n} escalon={i}>
                <p className="text-caption text-tinta-3">{p.n}</p>
                <h3 className="mt-3 text-title">{p.t}</h3>
                <p className="mt-2 max-w-[34ch] text-body text-tinta-2">{p.d}</p>
              </Revelar>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery, then the closing invitation. */}
      <section className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
        <Revelar>
          <Entrega items={ENTREGA} />
        </Revelar>
        <Revelar className="mt-24 text-center">
          <h2 className="mx-auto max-w-[14ch] text-headline md:text-display">Un regalo que no se olvida.</h2>
          <p className="mx-auto mt-4 max-w-[40ch] text-body-lg text-tinta-2">
            Cuéntanos para quién es y te ayudamos a diseñarlo.
          </p>
          <div className="mt-8 flex justify-center">
            <BotonEnlace href={enlaceWhatsApp("Hola, quiero personalizar un regalo.")} target="_blank" rel="noopener noreferrer">
              Escribir por WhatsApp
            </BotonEnlace>
          </div>
        </Revelar>
      </section>
    </>
  );
}
