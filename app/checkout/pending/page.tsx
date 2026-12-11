"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BotonEnlace } from "@/components/sistema/boton";
import { PantallaPedido, referencia, VolverATienda } from "@/components/sistema/pedido";

function Pendiente() {
  const q = useSearchParams();
  const id = q.get("order_id");
  const token = q.get("token");
  return (
    <PantallaPedido
      sobre={id ? `Pedido ${referencia(Number(id))}` : undefined}
      titulo="Tu pago está en proceso."
      acciones={
        id && token ? (
          <BotonEnlace href={`/mi-pedido/${id}?token=${encodeURIComponent(token)}`}>Seguir mi pedido</BotonEnlace>
        ) : (
          <VolverATienda />
        )
      }
    >
      Algunos medios, como efectivo o PSE, tardan en confirmarse. Te avisamos apenas Mercado Pago lo
      apruebe.
    </PantallaPedido>
  );
}

export default function Pagina() {
  return (
    <Suspense fallback={<PantallaPedido titulo="Tu pago está en proceso." />}>
      <Pendiente />
    </Suspense>
  );
}
