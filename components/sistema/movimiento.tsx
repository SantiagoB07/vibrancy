"use client";

/*
 * The five motion primitives (DESIGN.md › Movimiento). Every animation in the store is one of these
 * or a composition of them; a screen never defines its own curve or duration.
 *   Revelar      content enters the viewport once
 *   Responder    a control answers a press or hover (CSS only, see `responder` class names)
 *   Transformar  something changes in place: metal, caption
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
