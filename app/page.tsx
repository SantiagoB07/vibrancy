import type { Metadata } from "next";
import Link from "next/link";
import { PARA_AGENTES } from "@/lib/sitio";
import { cargarCatalogo } from "@/lib/catalogo";
import { BotonEnlace } from "@/components/sistema/boton";
import { TarjetaSeccion } from "@/components/sistema/catalogo";
import { Revelar } from "@/components/sistema/movimiento";
import { EnlaceWhatsApp } from "@/components/sistema/whatsapp";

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
        <h1
          className="mx-auto mt-3 max-w-[12ch] animate-revelar text-[44px] leading-[1.02] font-medium tracking-[-0.035em] md:text-hero"
          style={{ animationDelay: "300ms" }}
        >
          Arte hecho con amor.
        </h1>
        <div className="mt-8 flex animate-revelar items-center justify-center gap-6" style={{ animationDelay: "480ms" }}>
          <BotonEnlace href="/coleccion">Ver colección</BotonEnlace>
          <EnlaceWhatsApp
            texto="Hola, quiero personalizar un regalo."
            origen="inicio"
            className="text-body text-oro-claro transition-colors duration-(--duracion-rapida) hover:text-tinta-inversa"
          >
            WhatsApp ›
          </EnlaceWhatsApp>
        </div>
      </section>

      {/* Sections: one card per kind of gift. */}
      <section className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
        <Revelar className="mb-12 flex items-end justify-between gap-6">
          <h2 className="text-headline md:text-display">Colección.</h2>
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
    </>
  );
}
