"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { precio } from "@/lib/piezas";
import { Boton, BotonEnlace } from "@/components/sistema/boton";
import { FilaFicha, Ficha, PantallaPedido, referencia, usePedido, VolverATienda } from "@/components/sistema/pedido";

function Exito() {
  const q = useSearchParams();
  const id = q.get("order_id");
  const token = q.get("token");
  const { pedido, estado } = usePedido(id, token, { esperarPago: true });
  const [copiado, setCopiado] = useState(false);

  if (!id || !token)
    return (
      <PantallaPedido titulo="Gracias por tu compra." acciones={<VolverATienda />}>
        Recibimos tu pago. Si tienes dudas sobre tu pedido, escríbenos por WhatsApp.
      </PantallaPedido>
    );
  if (estado === "cargando") return <PantallaPedido titulo="Confirmando tu pago." >Esto toma unos segundos.</PantallaPedido>;
  if (estado === "error" || !pedido)
    return (
      <PantallaPedido titulo="Gracias por tu compra." acciones={<VolverATienda />}>
        No pudimos cargar tu pedido ahora. Escríbenos por WhatsApp con el número {referencia(Number(id))}.
      </PantallaPedido>
    );

  const pagado = pedido.status === "PAID";
  const seguimiento = `/mi-pedido/${pedido.id}?token=${encodeURIComponent(token)}`;

  return (
    <PantallaPedido
      sobre={`Pedido ${referencia(pedido.id)}`}
      titulo={pagado ? "Gracias. Ya es tuya." : "Estamos confirmando tu pago."}
      acciones={
        <>
          <BotonEnlace href={seguimiento}>Seguir mi pedido</BotonEnlace>
          <Boton
            variante="secundario"
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}${seguimiento}`);
              setCopiado(true);
              setTimeout(() => setCopiado(false), 1800);
            }}
          >
            {copiado ? "Enlace copiado" : "Copiar enlace"}
          </Boton>
        </>
      }
    >
      <p>
        {pagado
          ? "Recibimos tu pago y empezamos a preparar tu pieza. Guarda el enlace de seguimiento para ver cada paso."
          : "Mercado Pago aún no nos confirma el pago. Esta página se actualiza sola; también puedes volver más tarde con el enlace de seguimiento."}
      </p>
      <div className="mt-8">
        <Ficha>
          <FilaFicha k="Total" v={precio(pedido.total_amount)} />
          <FilaFicha k="Estado" v={pagado ? "Pagado" : "Confirmando"} />
        </Ficha>
      </div>
    </PantallaPedido>
  );
}

export default function Pagina() {
  return (
    <Suspense fallback={<PantallaPedido titulo="Confirmando tu pago." />}>
      <Exito />
    </Suspense>
  );
}
