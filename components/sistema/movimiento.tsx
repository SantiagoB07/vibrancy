"use client";

/*
 * The five motion primitives (DESIGN.md › Movimiento). Every animation in the store is one of these
 * or a composition of them; a screen never defines its own curve or duration.
 *   Revelar      content enters the viewport once
 *   Responder    a control answers a press or hover (CSS only, see `responder` class names)
 *   Transformar  something changes in place: metal, price, caption
 *   Continuar    the same piece travels between places (view transitions)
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
