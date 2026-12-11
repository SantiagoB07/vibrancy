"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SOCIAL_LINKS } from "@/lib/constants";
import { EnlaceWhatsApp } from "@/components/sistema/whatsapp";
import { cn } from "@/lib/utils";

const enlaces = [
  { href: "/coleccion", label: "Colección" },
  { href: "/coleccion/joyeria", label: "Dijes" },
  { href: "/coleccion/llaveros", label: "Llaveros" },
  { href: "/coleccion/esclavas-y-manillas", label: "Esclavas" },
  { href: "/coleccion#combos-de-accesorios", label: "Combos" },
];

export type EnlaceSeccion = { slug: string; nombre: string };

/*
 * The header disappears into the page: porcelain, no shadow, a hairline only once the page scrolls.
 * Over the dark hero it turns inverse so it never fights the piece.
 */
export function Header({ secciones }: { secciones: EnlaceSeccion[] }) {
  const ruta = usePathname();
  const [bajo, setBajo] = useState(false);
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuEn, setMenuEn] = useState<string | null>(null);
  const menu = menuEn === ruta;
  const sobreNoche = ruta === "/" && !bajo;
  // On a phone the menu has room for every section.
  const enlacesMenu = [
    { href: "/coleccion", label: "Colección" },
    ...secciones.map((s) => ({ href: `/coleccion/${s.slug}`, label: s.nombre })),
  ];

  useEffect(() => {
    const f = () => setBajo(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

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
          <EnlaceWhatsApp
            texto="Hola, quiero personalizar un regalo."
            origen="inicio"
            className="opacity-80 transition-opacity duration-(--duracion-rapida) hover:opacity-100"
          >
            WhatsApp
          </EnlaceWhatsApp>
        </nav>

        <div className="flex items-center gap-1">
          <button
            className="grid size-10 place-items-center rounded-full md:hidden"
            onClick={() => setMenuEn(menu ? null : ruta)}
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
        <nav className="h-[calc(100dvh-56px)] overflow-y-auto bg-porcelana px-5 pt-4 pb-10 text-tinta md:hidden">
          {[...enlacesMenu, { href: SOCIAL_LINKS.WHATSAPP, label: "WhatsApp" }].map((e, i) => (
            <Link
              key={e.href}
              href={e.href}
              className="block animate-revelar py-2 text-title"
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

