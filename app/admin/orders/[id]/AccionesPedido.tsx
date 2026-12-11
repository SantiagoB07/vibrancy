"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ESTADOS, type Estado } from "@/lib/estados";
import { Boton } from "@/components/sistema/boton";

/*
 * The order's next step as the one primary action. Other allowed moves sit behind "Más", and
 * cancelling always asks first. Shipping asks for the tracking number the customer will see.
 */
export function AccionesPedido({
  id,
  siguiente,
  otras,
}: {
  id: number;
  siguiente?: { estado: Estado; accion: string };
  otras: Estado[];
}) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [guia, setGuia] = useState("");
  const [mas, setMas] = useState(false);
  const resto = otras.filter((e) => e !== siguiente?.estado);

  const mover = async (estado: Estado) => {
    if (estado === "CANCELLED" && !window.confirm("¿Cancelar este pedido? No se puede deshacer.")) return;
    setEnviando(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: estado, trackingNumber: estado === "SHIPPED" ? guia.trim() || undefined : undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      toast(`Pedido: ${ESTADOS[estado].nombre.toLowerCase()}.`);
      setMas(false);
      router.refresh();
    } catch (e) {
      toast(e instanceof Error && e.message ? e.message : "No se pudo actualizar el pedido.");
    } finally {
      setEnviando(false);
    }
  };

  if (!siguiente && !resto.length) return null;

  return (
    <div className="flex flex-col items-start gap-3 md:items-end">
      {siguiente?.estado === "SHIPPED" && (
        <input
          value={guia}
          onChange={(e) => setGuia(e.target.value)}
          placeholder="Número de guía (opcional)"
          className="w-64 rounded-full bg-blanco px-5 py-2.5 text-body shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--tinta)]"
        />
      )}
      <div className="flex items-center gap-3">
        {resto.length > 0 && (
          <div className="relative">
            <Boton variante="secundario" onClick={() => setMas((v) => !v)} aria-expanded={mas} disabled={enviando}>
              Más
            </Boton>
            {mas && (
              <div className="absolute right-0 z-10 mt-2 w-56 animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both] overflow-hidden rounded-lg bg-blanco py-1 shadow-flotante">
                {resto.map((e) => (
                  <button
                    key={e}
                    onClick={() => mover(e)}
                    className={`block w-full px-4 py-2.5 text-left text-body transition-colors duration-(--duracion-rapida) hover:bg-neutro-hover ${e === "CANCELLED" ? "text-error" : ""}`}
                  >
                    {e === "CANCELLED" ? "Cancelar pedido" : `Pasar a: ${ESTADOS[e].nombre.toLowerCase()}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {siguiente && (
          <Boton onClick={() => mover(siguiente.estado)} disabled={enviando}>
            {enviando ? "Guardando…" : siguiente.accion}
          </Boton>
        )}
      </div>
    </div>
  );
}
