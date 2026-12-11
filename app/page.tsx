import Image from "next/image";
import Link from "next/link";
import { cargarCatalogo } from "@/lib/catalogo";
import { SOCIAL_LINKS } from "@/lib/constants";
import { BotonEnlace } from "@/components/sistema/boton";
import { Revelar } from "@/components/sistema/movimiento";
import { TarjetaPieza } from "@/components/sistema/tarjeta-pieza";

export const revalidate = 60;

const STORAGE = "https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public";

const pasos = [
  { n: "1", t: "Elige la pieza.", d: "Relicarios, dijes y placas en acero inoxidable, resistentes al agua y al uso diario." },
  { n: "2", t: "Cuéntanos tu historia.", d: "Escríbenos por WhatsApp: una frase, una fecha, dos fotos." },
  { n: "3", t: "La grabamos para ti.", d: "La grabamos en Colombia y te la enviamos a casa." },
];

export default async function Inicio() {
  const catalogo = await cargarCatalogo();
  const relicario = catalogo.find((p) => p.id === 1);

  return (
    <>
      {/* Hero: the only motion that plays on load, and only once. */}
      <section className="relative overflow-hidden bg-noche pt-28 text-center text-tinta-inversa md:pt-36">
        <p className="animate-revelar bg-[linear-gradient(90deg,var(--oro-claro),var(--oro))] bg-clip-text text-body-lg font-medium text-transparent">
          Relicarios
        </p>
        <h1
          className="mx-auto mt-3 max-w-[12ch] animate-revelar px-5 text-[44px] leading-[1.02] font-medium tracking-[-0.035em] md:text-hero"
          style={{ animationDelay: "120ms" }}
        >
          Guarda lo que más quieres.
        </h1>
        <p
          className="mx-auto mt-5 max-w-[40ch] animate-revelar px-5 text-body-lg text-tinta-inversa-2 md:text-[20px]"
          style={{ animationDelay: "240ms" }}
        >
          Dos fotos y una frase, grabadas en Colombia.
        </p>
        <div
          className="mt-8 flex animate-revelar items-center justify-center gap-6"
          style={{ animationDelay: "360ms" }}
        >
          <BotonEnlace href="/producto/1">Ver el relicario</BotonEnlace>
          <Link href="/coleccion" className="text-body text-oro-claro transition-colors duration-(--duracion-rapida) hover:text-tinta-inversa">
            Ver colección ›
          </Link>
        </div>
        <div className="relative mx-auto mt-12 h-[340px] max-w-[1200px] md:h-[520px]">
          <Image
            src={`${STORAGE}/product-images/img_relicario_corazon_1.jpg`}
            alt="Relicario Corazón dorado con dos fotos"
            fill
            priority
            sizes="100vw"
            className="hero-foto object-cover object-[center_55%] [mask-image:linear-gradient(transparent,#000_35%)]"
          />
        </div>
      </section>

      {/* Collection */}
      <section className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
        <Revelar className="mb-12 flex items-end justify-between gap-6">
          <h2 className="text-headline md:text-display">Cada pieza, una historia.</h2>
          <Link href="/coleccion" className="hidden shrink-0 text-body text-granate hover:text-granate-hover md:block">
            Ver todo ›
          </Link>
        </Revelar>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {catalogo.slice(0, 6).map((p, i) => (
            <Revelar key={p.id} escalon={i % 3}>
              <TarjetaPieza pieza={p} prioridad={i < 3} />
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

      {/* Closing invitation */}
      {relicario && (
        <section className="mx-auto max-w-[1200px] px-5 py-24 text-center md:px-8 md:py-32">
          <Revelar>
            <h2 className="mx-auto max-w-[14ch] text-headline md:text-display">Un regalo que no se olvida.</h2>
            <p className="mx-auto mt-4 max-w-[40ch] text-body-lg text-tinta-2">
              Personalízala con nosotros por WhatsApp y recíbela en toda Colombia.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <BotonEnlace href="/coleccion">Ver colección</BotonEnlace>
              <BotonEnlace href={SOCIAL_LINKS.WHATSAPP} variante="secundario" target="_blank" rel="noopener noreferrer">
                Escribir por WhatsApp
              </BotonEnlace>
            </div>
          </Revelar>
        </section>
      )}
    </>
  );
}
