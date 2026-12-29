import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import { desdeDe, portadaDe, precio, type Producto, type Seccion } from "@/lib/catalogo";
import { cn } from "@/lib/utils";

/*
 * The catalog's three pieces: a photo stage, a product card and a section card. Every photo sits on
 * the same lino stage; until a product has its photo, the stage shows its name instead, so a
 * missing photo reads as intentional and the grid keeps its rhythm.
 *
 * Photos blend with `darken`: any backdrop lighter than lino (white, or the cream of studio shots)
 * becomes exactly lino, so no photo shows its square. `multiply` would darken a cream backdrop
 * and leave a visible box. A 4% lift first puts cream backdrops a shade darker than lino above it
 * too; the product itself barely changes.
 */

export function Escenario({
  src,
  nombre,
  prioridad,
  sizes,
  className,
  classNameFoto,
}: {
  src?: string;
  nombre: string;
  prioridad?: boolean;
  sizes: string;
  className?: string;
  /** Overrides for the photo itself, e.g. less padding where it has to read bigger. */
  classNameFoto?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-lino", className)}>
      {src && (
        <Image
          src={src}
          alt={nombre}
          fill
          priority={prioridad}
          sizes={sizes}
          className={cn(
            "object-contain p-[12%] mix-blend-darken brightness-[1.07] transition-transform duration-(--duracion-lenta) ease-(--ease-entrar) group-hover:scale-[1.03]",
            classNameFoto,
          )}
        />
      )}
    </div>
  );
}

export function TarjetaProducto({ producto, prioridad }: { producto: Producto; prioridad?: boolean }) {
  return (
    <Link href={`/producto/${producto.slug}`} className="group block">
      <Escenario
        src={producto.fotos[0]}
        nombre={producto.nombre}
        prioridad={prioridad}
        sizes="(min-width: 1024px) 280px, (min-width: 640px) 30vw, 45vw"
        className="aspect-[4/5] rounded-lg"
      />
      <h3 className="mt-3 text-body font-medium">{producto.nombre}</h3>
      <p className="mt-1.5 text-caption text-tinta-2">{precio(producto.precio)}</p>
    </Link>
  );
}

export function TarjetaSeccion({ seccion, prioridad }: { seccion: Seccion; prioridad?: boolean }) {
  return (
    <Link href={`/coleccion/${seccion.slug}`} className="group block">
      <Escenario
        src={portadaDe(seccion)}
        nombre={seccion.nombre}
        prioridad={prioridad}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
        className="aspect-[4/3] rounded-lg"
      />
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="text-body-lg font-medium">{seccion.nombre}</h3>
        <span className="shrink-0 text-caption text-tinta-3">Desde {precio(desdeDe(seccion))}</span>
      </div>
    </Link>
  );
}

/** A grid of product cards: two columns on a phone, four on a wide screen. */
export function GrillaProductos({ productos, ...props }: { productos: Producto[] } & ComponentProps<"div">) {
  return (
    <div {...props} className={cn("grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4", props.className)}>
      {productos.map((p, i) => (
        <TarjetaProducto key={p.slug} producto={p} prioridad={i < 4} />
      ))}
    </div>
  );
}
