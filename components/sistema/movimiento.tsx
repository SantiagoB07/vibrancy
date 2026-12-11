"use client";

/*
 * The five motion primitives (DESIGN.md › Movimiento). Every animation in the store is one of these
 * or a composition of them; a screen never defines its own curve or duration.
 *   Revelar      content enters the viewport once
 *   Responder    a control answers a press or hover (CSS only, see `responder` class names)
 *   Transformar  something changes in place: metal, price, caption
 *   Continuar    the same piece travels between places (vuelo a la bolsa, view transitions)
 *   Brillar      a single shine across metal when its material changes
 */

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const reduceMovimiento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Revelar: fades content up once when it reaches the viewport. `escalon` staggers siblings. */
export function Revelar({
  children,
  como: Como = "div",
  escalon = 0,
  className,
}: {
  children: ReactNode;
  como?: ElementType;
  escalon?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Como
      ref={ref}
      className={cn(visible ? "animate-revelar" : "opacity-0", className)}
      style={{ animationDelay: `calc(var(--revelar-escalon) * ${Math.min(escalon, 6)})` }}
    >
      {children}
    </Como>
  );
}

/** Transformar for numbers: the price counts to its new value instead of jumping. */
export function Precio({ valor, className }: { valor: number; className?: string }) {
  const [mostrado, setMostrado] = useState(valor);
  const desde = useRef(valor);

  useEffect(() => {
    const inicio = desde.current;
    if (inicio === valor || reduceMovimiento()) {
      desde.current = valor;
      setMostrado(valor);
      return;
    }
    const t0 = performance.now();
    const dur = 420; // --duracion-base
    let raf = 0;
    const paso = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(inicio + (valor - inicio) * e);
      setMostrado(v);
      desde.current = v;
      if (k < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor]);

  return (
    <span className={cn("tabular-nums", className)}>
      $ {new Intl.NumberFormat("es-CO").format(mostrado)}
    </span>
  );
}

/** Transformar for short text: the old caption slides out, the new one in. */
export function TextoCambiante({ texto, className }: { texto: string; className?: string }) {
  return (
    <span className={cn("relative inline-grid overflow-hidden", className)}>
      <span key={texto} className="animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both]">
        {texto}
      </span>
    </span>
  );
}

/**
 * Continuar: a copy of `origen` flies in an arc to `destino` and fades as it lands.
 * Resolves when it lands so the bag can answer right then.
 */
export function volar(origen: HTMLElement, destino: HTMLElement): Promise<void> {
  if (reduceMovimiento()) return Promise.resolve();
  const a = origen.getBoundingClientRect();
  const b = destino.getBoundingClientRect();
  const copia = origen.cloneNode(true) as HTMLElement;
  Object.assign(copia.style, {
    position: "fixed",
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: "0",
    zIndex: "100",
    pointerEvents: "none",
  });
  document.body.appendChild(copia);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const s = Math.max(0.08, Math.min(b.width / a.width, 0.2));
  const anim = copia.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(${(1 + s) / 2})`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.2 },
    ],
    { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
  );
  return anim.finished.then(() => copia.remove()).catch(() => copia.remove());
}
