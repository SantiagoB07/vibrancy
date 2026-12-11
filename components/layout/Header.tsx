"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SOCIAL_LINKS } from "@/lib/constants";
import { useBolsa } from "@/components/sistema/bolsa";
import { cn } from "@/lib/utils";

const enlaces = [
  { href: "/coleccion", label: "Colección" },
  { href: "/coleccion#relicarios", label: "Relicarios" },
  { href: "/coleccion#dijes", label: "Dijes" },
  { href: "/coleccion#mascotas", label: "Mascotas" },
];

/*
 * The header disappears into the page: porcelain, no shadow, a hairline only once the page scrolls.
 * Over the dark hero it turns inverse so it never fights the piece.
 */
export function Header() {
  const ruta = usePathname();
  const [bajo, setBajo] = useState(false);
  const [menu, setMenu] = useState(false);
  const { cantidad, abrir, iconoRef, latido } = useBolsa();
  const sobreNoche = ruta === "/" && !bajo;

  useEffect(() => {
    const f = () => setBajo(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => setMenu(false), [ruta]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,color,box-shadow] duration-(--duracion-base) ease-(--ease-mover)",
        sobreNoche ? "bg-transparent text-tinta-inversa" : "bg-porcelana/85 text-tinta backdrop-blur-xl",
        bajo && "shadow-[0_1px_0_var(--neutro-borde)]",
      )}
    >
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-5 md:px-8">
        <Link href="/" className="text-[19px] font-medium tracking-[-0.03em]" aria-label="Vibrancy, inicio">
          Vibrancy
        </Link>

        <nav className="hidden items-center gap-8 text-caption md:flex">
          {enlaces.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="opacity-80 transition-opacity duration-(--duracion-rapida) hover:opacity-100"
            >
              {e.label}
            </Link>
          ))}
          <a
            href={SOCIAL_LINKS.WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="opacity-80 transition-opacity duration-(--duracion-rapida) hover:opacity-100"
          >
            Ayuda
          </a>
        </nav>

        <div className="flex items-center gap-1">
          <button
            ref={iconoRef}
            onClick={abrir}
            key={latido}
            className={cn(
              "relative grid size-10 place-items-center rounded-full transition-colors duration-(--duracion-rapida)",
              sobreNoche ? "hover:bg-white/10" : "hover:bg-neutro-hover",
              latido > 0 && "latido",
            )}
            aria-label={cantidad ? `Abrir la bolsa, ${cantidad} piezas` : "Abrir la bolsa"}
          >
            <IconoBolsa />
            {cantidad > 0 && (
              <span className="absolute top-1 right-0.5 grid h-4 min-w-4 animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both] place-items-center rounded-full bg-granate px-1 text-[10px] leading-none font-medium text-blanco tabular-nums">
                {cantidad}
              </span>
            )}
          </button>
          <button
            className="grid size-10 place-items-center rounded-full md:hidden"
            onClick={() => setMenu((v) => !v)}
            aria-expanded={menu}
            aria-label="Menú"
          >
            <span className="relative block h-3 w-5">
              <span
                className={cn(
                  "absolute inset-x-0 top-0 h-px bg-current transition-transform duration-(--duracion-base) ease-(--ease-mover)",
                  menu && "translate-y-1.5 rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-(--duracion-base) ease-(--ease-mover)",
                  menu && "-translate-y-1.5 -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {menu && (
        <nav className="h-[calc(100dvh-56px)] bg-porcelana px-5 pt-6 text-tinta md:hidden">
          {[...enlaces, { href: SOCIAL_LINKS.WHATSAPP, label: "Ayuda" }].map((e, i) => (
            <Link
              key={e.href}
              href={e.href}
              className="block animate-revelar py-3 text-headline"
              style={{ animationDelay: `calc(var(--revelar-escalon) * ${i})` }}
            >
              {e.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function IconoBolsa() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <path d="M5 8h14l-1 12.5a1 1 0 0 1-1 .9H7a1 1 0 0 1-1-.9L5 8Z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </svg>
  );
}
