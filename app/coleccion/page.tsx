import type { Metadata } from "next";
import { cargarCatalogo } from "@/lib/catalogo";
import { Revelar } from "@/components/sistema/movimiento";
import { TarjetaPieza } from "@/components/sistema/tarjeta-pieza";

export const revalidate = 60;
export const metadata: Metadata = { title: "Colección" };

const ORDEN = ["Relicarios", "Dijes", "Mascotas", "Llaveros"] as const;

export default async function Coleccion() {
  const catalogo = await cargarCatalogo();

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-32 pb-24 md:px-8 md:pt-40">
      <Revelar>
        <h1 className="text-display md:text-hero">Colección.</h1>
        <p className="mt-4 max-w-[44ch] text-body-lg text-tinta-2">
          Elige una pieza y personalízala. Ves el resultado antes de pagar.
        </p>
      </Revelar>

      {ORDEN.map((cat) => {
        const piezas = catalogo.filter((p) => p.categoria === cat);
        if (!piezas.length) return null;
        return (
          <section key={cat} id={cat.toLowerCase()} className="scroll-mt-24 pt-20">
            <Revelar>
              <h2 className="mb-8 text-title">{cat}</h2>
            </Revelar>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {piezas.map((p, i) => (
                <Revelar key={p.id} escalon={i}>
                  <TarjetaPieza pieza={p} />
                </Revelar>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
