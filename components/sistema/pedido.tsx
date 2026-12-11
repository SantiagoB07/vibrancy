"use client";

/*
 * Everything after "Pagar" reads one order the same way: `usePedido` fetches it with its access
 * token (optionally polling while a payment confirms) and `PantallaPedido` frames every state
 * screen — transfer, confirming, paid, rejected, pending, tracking — with one layout.
 */

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Revelar } from "./movimiento";

export interface Pedido {
  id: number;
  status: string;
  total_amount: number;
  created_at?: string;
  tracking_number?: string | null;
}

export interface ItemPedido {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  personalization_front?: string | null;
  personalization_back?: string | null;
  products?: { title?: string } | null;
  photos?: { public_url: string | null; position: number }[];
}

export interface ClientePedido {
  name: string;
  phone: string;
  address: string;
  neighborhood?: string | null;
  locality: string;
}

export const referencia = (id: number) => `VIB-${String(id).padStart(5, "0")}`;

export function usePedido(id: string | null, token: string | null, opciones?: { esperarPago?: boolean }) {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [items, setItems] = useState<ItemPedido[]>([]);
  const [cliente, setCliente] = useState<ClientePedido | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">(id && token ? "cargando" : "error");

  useEffect(() => {
    if (!id || !token) return;
    let vivo = true;
    let intentos = 0;
    let t: ReturnType<typeof setTimeout>;
    const leer = async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!vivo) return;
        setPedido(data.order);
        setItems(data.items ?? []);
        setCliente(data.customer ?? null);
        setEstado("listo");
        // Mercado Pago's webhook can land a few seconds after the customer returns.
        if (opciones?.esperarPago && data.order.status !== "PAID" && ++intentos <= 6) t = setTimeout(leer, 3000);
      } catch {
        if (vivo) setEstado("error");
      }
    };
    leer();
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [id, token, opciones?.esperarPago]);

  return { pedido, items, cliente, estado };
}

export function PantallaPedido({
  sobre,
  titulo,
  children,
  acciones,
}: {
  sobre?: string;
  titulo: string;
  children?: ReactNode;
  acciones?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[560px] px-5 pt-32 pb-24 md:pt-40">
      <Revelar>
        {sobre && <p className="text-caption text-tinta-3">{sobre}</p>}
        <h1 className="mt-1 text-headline md:text-display">{titulo}</h1>
      </Revelar>
      {children && (
        <Revelar escalon={1} className="mt-6 text-body-lg text-tinta-2">
          {children}
        </Revelar>
      )}
      {acciones && (
        <Revelar escalon={2} className="mt-10 flex flex-wrap items-center gap-4">
          {acciones}
        </Revelar>
      )}
    </div>
  );
}

export function VolverATienda() {
  return (
    <Link href="/coleccion" className="text-body text-granate transition-colors duration-(--duracion-rapida) hover:text-granate-hover">
      Volver a la colección ›
    </Link>
  );
}

/** A quiet panel for facts the customer may need to copy or check. */
export function Ficha({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y divide-neutro-borde rounded-lg bg-blanco px-5 text-body text-tinta shadow-[inset_0_0_0_1px_var(--neutro-borde)]">
      {children}
    </div>
  );
}

export function FilaFicha({ k, v, accion }: { k: string; v: ReactNode; accion?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <span className="text-tinta-3">{k}</span>
      <span className="flex items-center gap-3 text-right">
        <span className="tabular-nums">{v}</span>
        {accion}
      </span>
    </div>
  );
}
