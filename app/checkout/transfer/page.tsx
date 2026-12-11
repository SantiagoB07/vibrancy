"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BRAND, PAYMENT_CONFIG } from "@/lib/constants";
import { precio } from "@/lib/piezas";
import { Boton } from "@/components/sistema/boton";
import { FilaFicha, Ficha, PantallaPedido, referencia, usePedido, VolverATienda } from "@/components/sistema/pedido";

function Transferencia() {
  const q = useSearchParams();
  const id = q.get("order_id");
  const token = q.get("token");
  const { pedido, estado } = usePedido(id, token);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [abriendo, setAbriendo] = useState(false);

  if (estado === "cargando") return <PantallaPedido titulo="Un momento." />;
  if (estado === "error" || !pedido)
    return (
      <PantallaPedido titulo="No encontramos tu pedido." acciones={<VolverATienda />}>
        Revisa el enlace o escríbenos por WhatsApp y te ayudamos.
      </PantallaPedido>
    );

  const ref = referencia(pedido.id);

  const copiar = (texto: string, clave: string) => {
    navigator.clipboard.writeText(texto);
    setCopiado(clave);
    setTimeout(() => setCopiado(null), 1800);
  };

  const enviarComprobante = async () => {
    setAbriendo(true);
    try {
      await fetch(`/api/orders/${pedido.id}/update-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, status: "PENDING_TRANSFER" }),
      });
    } catch {
      // The message still goes out; the team updates the status by hand if this failed.
    }
    const texto = encodeURIComponent(
      `Hola, acabo de transferir para mi pedido en ${BRAND.NAME}.\n\nPedido: ${ref}\nTotal: ${precio(pedido.total_amount)}\n\nAdjunto el comprobante.`,
    );
    window.open(`https://wa.me/${PAYMENT_CONFIG.WHATSAPP}?text=${texto}`, "_blank");
    setAbriendo(false);
  };

  const copiarBtn = (texto: string, clave: string) => (
    <button
      onClick={() => copiar(texto, clave)}
      className="rounded-full px-3 py-1 text-caption text-granate transition-colors duration-(--duracion-rapida) hover:bg-granate-suave"
    >
      {copiado === clave ? "Copiado" : "Copiar"}
    </button>
  );

  return (
    <PantallaPedido
      sobre={`Pedido ${ref}`}
      titulo="Transfiere y listo."
      acciones={
        <>
          <Boton onClick={enviarComprobante} disabled={abriendo}>
            Enviar comprobante por WhatsApp
          </Boton>
          <VolverATienda />
        </>
      }
    >
      <p>Transfiere el total a cualquiera de estas cuentas y envíanos el comprobante. Confirmamos tu pedido por WhatsApp.</p>
      <div className="mt-8">
        <Ficha>
          <FilaFicha k="Total" v={precio(pedido.total_amount)} accion={copiarBtn(String(pedido.total_amount), "total")} />
          <FilaFicha k="Nequi" v={PAYMENT_CONFIG.NEQUI} accion={copiarBtn(PAYMENT_CONFIG.NEQUI, "nequi")} />
          <FilaFicha k="Daviplata" v={PAYMENT_CONFIG.DAVIPLATA} accion={copiarBtn(PAYMENT_CONFIG.DAVIPLATA, "daviplata")} />
          <FilaFicha k="Titular" v={PAYMENT_CONFIG.TITULAR} />
        </Ficha>
      </div>
    </PantallaPedido>
  );
}

export default function Pagina() {
  return (
    <Suspense fallback={<PantallaPedido titulo="Un momento." />}>
      <Transferencia />
    </Suspense>
  );
}
