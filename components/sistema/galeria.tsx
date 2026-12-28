"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Escenario } from "@/components/sistema/catalogo";
import { cn } from "@/lib/utils";

/*
 * A product's photos the way people expect from any shop on their phone: swipe the big photo,
 * tap a thumbnail to bring it up, tap the photo to see it whole on a dark screen. The carousel is
 * plain CSS scroll-snap, so swiping feels native and nothing loads until it is needed.
 */
export function Galeria({ fotos, nombre }: { fotos: string[]; nombre: string }) {
  const pista = useRef<HTMLDivElement>(null);
  const visor = useRef<HTMLDialogElement>(null);
  const pistaVisor = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const varias = fotos.length > 1;

  // Which photo is in view, from the scroll position.
  const alDesplazar = (el: HTMLDivElement | null) => {
    if (!el || !el.clientWidth) return;
    setActual(Math.round(el.scrollLeft / el.clientWidth));
  };
  const ir = (el: HTMLDivElement | null, i: number, suave = true) => {
    if (!el) return;
    const n = (i + fotos.length) % fotos.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: suave ? "smooth" : "instant" });
  };

  const abrir = () => {
    visor.current?.showModal();
    // Open the viewer on the photo being looked at.
    requestAnimationFrame(() => ir(pistaVisor.current, actual, false));
  };

  // Keep the page carousel on the photo last seen in the viewer.
  useEffect(() => {
    const d = visor.current;
    if (!d) return;
    const alCerrar = () => ir(pista.current, actual, false);
    d.addEventListener("close", alCerrar);
    return () => d.removeEventListener("close", alCerrar);
  });

  if (!fotos.length) return <Escenario nombre={nombre} sizes="100vw" className="aspect-square rounded-xl" />;

  return (
    <div>
      <div className="relative">
        <div
          ref={pista}
          onScroll={(e) => alDesplazar(e.currentTarget)}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={`Fotos de ${nombre}`}
        >
          {fotos.map((f, i) => (
            <button
              key={f}
              type="button"
              onClick={abrir}
              className="w-full shrink-0 snap-center cursor-zoom-in"
              aria-label={`Ver foto ${i + 1} de ${fotos.length} en grande`}
            >
              <Escenario
                src={f}
                nombre={`${nombre}, foto ${i + 1}`}
                prioridad={i === 0}
                sizes="(min-width: 768px) 600px, 100vw"
                className="aspect-square"
                classNameFoto="p-[2%]"
              />
            </button>
          ))}
        </div>

        {varias && (
          <>
            <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-tinta/70 px-2.5 py-1 text-caption text-blanco tabular-nums">
              {actual + 1} / {fotos.length}
            </span>
            <Flecha lado="antes" onClick={() => ir(pista.current, actual - 1)} />
            <Flecha lado="despues" onClick={() => ir(pista.current, actual + 1)} />
          </>
        )}
      </div>

      {varias && (
        <div className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {fotos.map((f, i) => (
            <button
              key={f}
              type="button"
              onClick={() => ir(pista.current, i)}
              aria-label={`Foto ${i + 1}`}
              aria-current={i === actual}
              className={cn(
                "relative w-[18%] max-w-24 shrink-0 overflow-hidden rounded-md",
                // The ring is drawn over the photo so every thumbnail stays at full strength.
                i === actual && "after:absolute after:inset-0 after:rounded-md after:shadow-[inset_0_0_0_2px_var(--tinta)]",
              )}
            >
              <Escenario src={f} nombre="" sizes="96px" className="pointer-events-none aspect-square" classNameFoto="p-[3%]" />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={visor}
        onClick={(e) => e.target === e.currentTarget && visor.current?.close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-tinta p-0 text-blanco backdrop:bg-tinta"
        aria-label={`Fotos de ${nombre}`}
      >
        <div
          ref={pistaVisor}
          onScroll={(e) => {
            alDesplazar(e.currentTarget);
          }}
          className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {fotos.map((f, i) => (
            <div key={f} className="relative h-full w-full shrink-0 snap-center">
              <Image src={f} alt={`${nombre}, foto ${i + 1}`} fill sizes="100vw" className="object-contain" />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => visor.current?.close()}
          className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-blanco/15 text-[22px] leading-none backdrop-blur"
          aria-label="Cerrar"
        >
          ×
        </button>
        {varias && (
          <>
            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-blanco/15 px-3 py-1 text-caption tabular-nums backdrop-blur">
              {actual + 1} / {fotos.length}
            </span>
            <Flecha lado="antes" oscuro onClick={() => ir(pistaVisor.current, actual - 1)} />
            <Flecha lado="despues" oscuro onClick={() => ir(pistaVisor.current, actual + 1)} />
          </>
        )}
      </dialog>
    </div>
  );
}

/** Previous/next arrows: only with a mouse; on a phone you swipe. */
function Flecha({ lado, oscuro, onClick }: { lado: "antes" | "despues"; oscuro?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={lado === "antes" ? "Foto anterior" : "Foto siguiente"}
      className={cn(
        "absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full text-[20px] leading-none transition-colors duration-(--duracion-rapida) [@media(hover:hover)]:grid",
        lado === "antes" ? "left-3" : "right-3",
        oscuro ? "bg-blanco/15 text-blanco hover:bg-blanco/25" : "bg-blanco/80 text-tinta hover:bg-blanco",
      )}
    >
      {lado === "antes" ? "‹" : "›"}
    </button>
  );
}
