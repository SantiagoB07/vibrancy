"use client";

import Image from "next/image";
import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { SOCIAL_LINKS } from "@/lib/constants";
import { imagenDe, piezaPorId, precio } from "@/lib/piezas";
import { cn } from "@/lib/utils";
import { BotonEnlace } from "@/components/sistema/boton";
import { Revelar } from "@/components/sistema/movimiento";
import { FilaFicha, Ficha, PantallaPedido, referencia, usePedido, VolverATienda } from "@/components/sistema/pedido";

/* What each status means to the customer, and how far along the four steps it is. */
const ESTADOS: Record<string, { titulo: string; texto: string; paso: number }> = {
  PENDING_PAYMENT: { titulo: "Esperando tu pago.", texto: "Cuando se confirme el pago empezamos a preparar tu pieza.", paso: -1 },
  PENDING_TRANSFER: { titulo: "Revisando tu transferencia.", texto: "Te confirmamos por WhatsApp apenas veamos el comprobante.", paso: -1 },
  PAID: { titulo: "Pago confirmado.", texto: "Tu pieza entra a producción en breve.", paso: 0 },
  IN_PRODUCTION: { titulo: "Estamos grabando tu pieza.", texto: "Te avisamos cuando salga hacia tu casa.", paso: 1 },
  SHIPPED: { titulo: "Va en camino.", texto: "Tu pieza ya salió. Pronto llega a tu puerta.", paso: 2 },
  DELIVERED: { titulo: "Entregada.", texto: "Esperamos que la disfrutes mucho.", paso: 3 },
  CANCELLED: { titulo: "Pedido cancelado.", texto: "Si crees que es un error, escríbenos por WhatsApp.", paso: -2 },
  PAYMENT_REJECTED: { titulo: "El pago fue rechazado.", texto: "Puedes intentarlo de nuevo o escribirnos por WhatsApp.", paso: -2 },
};

const PASOS = ["Pagado", "Grabando", "Enviado", "Entregado"];

function Seguimiento() {
  const { id } = useParams<{ id: string }>();
  const token = useSearchParams().get("token");
  const { pedido, items, cliente, estado } = usePedido(id, token);

  if (estado === "cargando") return <PantallaPedido titulo="Un momento." />;
  if (estado === "error" || !pedido)
    return (
      <PantallaPedido titulo="No encontramos tu pedido." acciones={<VolverATienda />}>
        Revisa que el enlace esté completo o escríbenos por WhatsApp.
      </PantallaPedido>
    );

  const e = ESTADOS[pedido.status] ?? ESTADOS.PENDING_PAYMENT;
  const primera = items[0] && piezaPorId(items[0].product_id);

  return (
    <div className="mx-auto max-w-[880px] px-5 pt-32 pb-24 md:pt-40">
      <Revelar className="grid items-center gap-8 md:grid-cols-[1fr_220px]">
        <div>
          <p className="text-caption text-tinta-3">
            Pedido {referencia(pedido.id)}
            {pedido.created_at &&
              ` · ${new Date(pedido.created_at).toLocaleDateString("es-CO", { day: "numeric", month: "long" })}`}
          </p>
          <h1 className="mt-1 text-headline md:text-display">{e.titulo}</h1>
          <p className="mt-4 text-body-lg text-tinta-2">{e.texto}</p>
          {pedido.tracking_number && (
            <p className="mt-3 text-body text-tinta">Guía de envío: {pedido.tracking_number}</p>
          )}
        </div>
        {primera && (
          <div className="relative aspect-square overflow-hidden rounded-xl bg-lino">
            <Image src={imagenDe(primera) ?? ""} alt={primera.nombre} fill sizes="220px" className="object-contain p-[12%] mix-blend-multiply" />
          </div>
        )}
      </Revelar>

      {e.paso > -2 && (
        <Revelar escalon={1} className="mt-14">
          <div className="relative h-px bg-neutro-fuerte">
            <div
              className="absolute inset-y-0 left-0 w-full origin-left bg-tinta transition-transform duration-(--duracion-escena) ease-(--ease-entrar)"
              style={{ transform: `scaleX(${Math.max(0, e.paso) / (PASOS.length - 1)})` }}
            />
          </div>
          <ol className="mt-4 grid grid-cols-4 text-caption">
            {PASOS.map((p, i) => (
              <li
                key={p}
                className={cn(
                  "relative pt-2 transition-colors duration-(--duracion-lenta)",
                  i <= e.paso ? "text-tinta" : "text-tinta-3",
                  i === PASOS.length - 1 && "text-right",
                  i > 0 && i < PASOS.length - 1 && "text-center",
                )}
              >
                <span
                  className={cn(
                    "absolute -top-[21px] size-2.5 rounded-full ring-4 ring-porcelana",
                    i <= e.paso ? "bg-tinta" : "bg-neutro-fuerte",
                    i === 0 && "left-0",
                    i === PASOS.length - 1 && "right-0",
                    i > 0 && i < PASOS.length - 1 && "left-1/2 -translate-x-1/2",
                  )}
                />
                {p}
              </li>
            ))}
          </ol>
        </Revelar>
      )}

      <Revelar escalon={2} className="mt-16 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-4 text-title">Tus piezas.</h2>
          <Ficha>
            {items.map((it) => {
              const pz = piezaPorId(it.product_id);
              return (
                <div key={it.id} className="flex gap-4 py-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-lino">
                    {pz && <Image src={imagenDe(pz) ?? ""} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <p className="truncate">
                        {pz?.nombre ?? it.products?.title}
                        {it.quantity > 1 && <span className="text-tinta-3"> × {it.quantity}</span>}
                      </p>
                      <p className="tabular-nums">{precio(it.unit_price * it.quantity)}</p>
                    </div>
                    {it.personalization_front && it.product_id !== 3 && (
                      <p className="truncate text-caption text-tinta-3">“{it.personalization_front}”</p>
                    )}
                    {!!it.photos?.length && (
                      <p className="text-caption text-tinta-3">
                        {it.photos.length} {it.photos.length === 1 ? "foto" : "fotos"}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
            <FilaFicha k="Total" v={precio(pedido.total_amount)} />
          </Ficha>
        </section>
        {cliente && (
          <section>
            <h2 className="mb-4 text-title">Entrega.</h2>
            <Ficha>
              <div className="py-4 text-body">
                <p>{cliente.name}</p>
                <p className="text-tinta-2">
                  {cliente.address}
                  {cliente.neighborhood && `, ${cliente.neighborhood}`}
                </p>
                <p className="text-tinta-2">{cliente.locality}</p>
                <p className="mt-2 text-tinta-3">{cliente.phone}</p>
              </div>
            </Ficha>
          </section>
        )}
      </Revelar>

      <Revelar escalon={3} className="mt-14 flex flex-wrap items-center gap-4">
        <BotonEnlace href={SOCIAL_LINKS.WHATSAPP} variante="secundario" target="_blank" rel="noopener noreferrer">
          ¿Dudas? Escríbenos
        </BotonEnlace>
        <VolverATienda />
      </Revelar>
    </div>
  );
}

export default function Pagina() {
  return (
    <Suspense fallback={<PantallaPedido titulo="Un momento." />}>
      <Seguimiento />
    </Suspense>
  );
}
