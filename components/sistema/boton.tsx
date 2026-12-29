import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/*
 * The store's three kinds of action. `principal` (granate) appears once per view: the step that
 * leads to buying. `secundario` sits beside it. `enlace` is a quiet text action ("Ver colección ›").
 * Responder: every press scales to .98 in 120ms; hover changes color in 240ms.
 */
const estilos = {
  principal:
    "bg-granate text-tinta hover:bg-granate-hover disabled:bg-neutro-fuerte disabled:text-tinta-3",
  secundario: "bg-transparent text-tinta shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] hover:bg-neutro-hover",
  inverso: "bg-porcelana text-tinta hover:bg-lino",
  enlace: "text-tinta underline decoration-granate decoration-2 underline-offset-4 px-0 h-auto",
} as const;

type Variante = keyof typeof estilos;

const base =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-body font-medium " +
  "transition-[background-color,color,box-shadow,transform] duration-(--duracion-rapida) ease-(--ease-entrar) " +
  "active:scale-[0.98] active:duration-(--duracion-respuesta) disabled:pointer-events-none";

/** The classes of a button, for elements that aren't a Boton (an external link, for one). */
export const claseBoton = (variante: Variante = "principal", className?: string) => cn(base, estilos[variante], className);

export function Boton({
  variante = "principal",
  className,
  ...props
}: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={cn(base, estilos[variante], className)} {...props} />;
}

export function BotonEnlace({
  variante = "principal",
  className,
  ...props
}: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={cn(base, estilos[variante], className)} {...props} />;
}
