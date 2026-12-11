import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cargarCatalogo, cargarPieza } from "@/lib/catalogo";
import { imagenDe } from "@/lib/piezas";
import { Configurador } from "@/components/sistema/configurador";
import { Revelar } from "@/components/sistema/movimiento";
import { TarjetaPieza } from "@/components/sistema/tarjeta-pieza";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await cargarCatalogo()).map((p) => ({ id: String(p.id) }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pieza } = await cargarPieza(Number((await params).id));
  if (!pieza) return {};
  const foto = imagenDe(pieza, pieza.variantes[0]?.metal) ?? pieza.foto ?? undefined;
  return {
    title: pieza.nombre,
    description: pieza.promesa,
    openGraph: { title: `${pieza.nombre} · Vibrancy`, description: pieza.promesa, images: foto ? [foto] : [] },
  };
}

const detalles = [
  ["Material", "Acero inoxidable"],
  ["Envío", "A toda Colombia"],
  ["Pago", "Mercado Pago o transferencia"],
];

export default async function Producto({ params }: Props) {
  const { pieza, catalogo } = await cargarPieza(Number((await params).id));
  if (!pieza) notFound();

  const otras = catalogo.filter((p) => p.id !== pieza.id && p.categoria === pieza.categoria);
  const relacionadas = [...otras, ...catalogo.filter((p) => p.id !== pieza.id && !otras.includes(p))].slice(0, 3);

  return (
    <>
      <Configurador pieza={pieza} />

      <section className="bg-lino">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 md:grid-cols-[1fr_2fr] md:px-8">
          <Revelar>
            <h2 className="text-headline">Detalles.</h2>
          </Revelar>
          <Revelar escalon={1}>
            <dl className="divide-y divide-neutro-borde border-y border-neutro-borde">
              {detalles.map(([k, v]) => (
                <div key={k} className="flex justify-between py-4 text-body">
                  <dt className="text-tinta-3">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Revelar>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 py-24 md:px-8">
        <Revelar>
          <h2 className="mb-10 text-headline">También te puede gustar.</h2>
        </Revelar>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {relacionadas.map((p, i) => (
            <Revelar key={p.id} escalon={i}>
              <TarjetaPieza pieza={p} />
            </Revelar>
          ))}
        </div>
      </section>
    </>
  );
}
