import { SOCIAL_LINKS } from "@/lib/constants";
import { BotonEnlace } from "@/components/sistema/boton";
import { PantallaPedido } from "@/components/sistema/pedido";

export default function PagoFallido() {
  return (
    <PantallaPedido
      titulo="El pago no se completó."
      acciones={
        <>
          <BotonEnlace href="/coleccion">Volver a la colección</BotonEnlace>
          <BotonEnlace href={SOCIAL_LINKS.WHATSAPP} variante="secundario" target="_blank" rel="noopener noreferrer">
            Escribirnos
          </BotonEnlace>
        </>
      }
    >
      Si fue rechazado, no se hizo ningún cobro. Puedes intentarlo con otro medio de pago o escribirnos por WhatsApp y
      terminamos tu compra juntos.
    </PantallaPedido>
  );
}
