"use client";

/*
 * The product page's top: the piece on its lino stage, its metals, its price and one action.
 * Pieces are customized on WhatsApp, so the only primary action opens a chat that already names
 * the piece and the metal the customer was looking at.
 */

import Image from "next/image";
import { useMemo, useState } from "react";
import type { PiezaViva } from "@/lib/catalogo";
import { CONTACT } from "@/lib/constants";
import { imagenDe, METALES, type MetalId } from "@/lib/piezas";
import { cn } from "@/lib/utils";
import { Precio, TextoCambiante } from "./movimiento";

export function FichaPieza({ pieza }: { pieza: PiezaViva }) {
  const metales = useMemo(() => [...new Set(pieza.variantes.map((v) => v.metal))], [pieza.variantes]);
  const [metal, setMetal] = useState<MetalId | null>(metales[0] ?? null);
  const [brillo, setBrillo] = useState(0);

  const capas = metales.length ? metales : (["base"] as const);
  const valor = pieza.variantes.find((v) => v.metal === metal)?.precio ?? pieza.precio;
  const mensaje = `Hola, quiero personalizar esta pieza: ${pieza.nombre}${metal && metales.length > 1 ? ` (${METALES[metal].nombre.toLowerCase()})` : ""}.`;
  const whatsapp = `https://wa.me/${CONTACT.WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;

  const elegir = (m: MetalId) => {
    if (m === metal) return;
    setMetal(m);
    setBrillo((n) => n + 1);
  };

  return (
    <div className="mx-auto grid max-w-[1200px] gap-10 px-5 pt-20 pb-24 md:grid-cols-[1.15fr_1fr] md:gap-16 md:px-8 md:pt-28">
      <div className="md:sticky md:top-20 md:self-start">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-lino">
          {capas.map((m) => {
            const src = m === "base" ? imagenDe(pieza) : imagenDe(pieza, m);
            if (!src) return null;
            const visible = m === (metal ?? capas[0]);
            return (
              <Image
                key={m}
                src={src}
                alt={visible ? pieza.nombre : ""}
                fill
                priority
                sizes="(min-width: 768px) 600px, 100vw"
                className={cn(
                  "object-contain p-[10%] mix-blend-multiply transition-opacity duration-(--duracion-lenta) ease-(--ease-mover)",
                  visible ? "opacity-100" : "opacity-0",
                )}
              />
            );
          })}
          {brillo > 0 && (
            <span
              key={brillo}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-brillar bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.55),transparent)] mix-blend-soft-light"
            />
          )}
        </div>
        <div className="mt-4 flex items-center justify-between text-caption text-tinta-3">
          <TextoCambiante texto={metal ? METALES[metal].nombre : pieza.categoria} />
          <span>Acero inoxidable</span>
        </div>
      </div>

      <div>
        <h1 className="text-headline md:text-display">{pieza.nombre}.</h1>
        <p className="mt-2 text-body-lg text-tinta-2">{pieza.promesa}</p>
        <p className="mt-6 text-title">
          <Precio valor={valor} />
        </p>

        {metales.length > 1 && (
          <div className="mt-8">
            <p className="text-caption text-tinta-3">Metal</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {metales.map((m) => (
                <button
                  key={m}
                  onClick={() => elegir(m)}
                  aria-pressed={metal === m}
                  className={cn(
                    "flex h-14 items-center gap-3 rounded-full pr-6 pl-2 text-body transition-[box-shadow,transform] duration-(--duracion-rapida) ease-(--ease-entrar) active:scale-[0.98]",
                    metal === m
                      ? "bg-blanco shadow-[inset_0_0_0_1.5px_var(--tinta)]"
                      : "bg-blanco shadow-[inset_0_0_0_1px_var(--neutro-borde)] hover:shadow-[inset_0_0_0_1px_var(--neutro-fuerte)]",
                  )}
                >
                  <span className="size-10 rounded-full" style={{ background: METALES[m].muestra }} />
                  {METALES[m].nombre}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 border-t border-neutro-borde pt-8">
          <p className="max-w-[44ch] text-body text-tinta-2">
            Cuéntanos qué quieres grabar y te ayudamos a personalizarla por WhatsApp.
          </p>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-granate px-7 text-body font-medium text-blanco transition-[background-color,transform] duration-(--duracion-rapida) ease-(--ease-entrar) hover:bg-granate-hover active:scale-[0.98]"
          >
            Personalizar por WhatsApp
          </a>
          <p className="mt-3 text-caption text-tinta-3">{CONTACT.PHONE}</p>
        </div>
      </div>
    </div>
  );
}
