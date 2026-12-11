import Image from "next/image";
import Link from "next/link";
import type { PiezaViva } from "@/lib/catalogo";
import { imagenDe, METALES, precio } from "@/lib/piezas";

/*
 * The catalog card. The piece fills a lino stage; name, promise and price sit below in three
 * weights of ink. Hover lifts the photo by 3% (Responder); nothing else moves.
 */
export function TarjetaPieza({ pieza, prioridad }: { pieza: PiezaViva; prioridad?: boolean }) {
  const href = `/producto/${pieza.id}`;
  const metales = [...new Set(pieza.variantes.map((v) => v.metal))];
  const desde = Math.min(pieza.precio, ...pieza.variantes.map((v) => v.precio));
  const foto = imagenDe(pieza, metales[0]) ?? pieza.foto;

  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-lino">
        {foto && (
          <Image
            src={foto}
            alt={pieza.nombre}
            fill
            priority={prioridad}
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
            className="object-contain p-[12%] mix-blend-multiply transition-transform duration-(--duracion-lenta) ease-(--ease-entrar) group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-body-lg font-medium">{pieza.nombre}</h3>
          <p className="mt-0.5 text-caption text-tinta-3">{pieza.promesa}</p>
        </div>
        {metales.length > 1 && (
          <div className="mt-1.5 flex shrink-0 -space-x-1" aria-label={metales.map((m) => METALES[m].nombre).join(", ")}>
            {metales.map((m) => (
              <span
                key={m}
                className="size-3.5 rounded-full ring-2 ring-porcelana"
                style={{ background: METALES[m].muestra }}
              />
            ))}
          </div>
        )}
      </div>
      <p className="mt-2 text-caption text-tinta-2">Desde {precio(desde)}</p>
    </Link>
  );
}
