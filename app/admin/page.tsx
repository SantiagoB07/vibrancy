import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BANDEJAS, infoEstado } from "@/lib/estados";
import { precio } from "@/lib/piezas";
import { referencia } from "@/components/sistema/pedido";
import { cn } from "@/lib/utils";

/*
 * The admin inbox. Orders are grouped by what the shop has to do next (confirm, engrave, ship),
 * so the first screen answers "what do I do today?" instead of showing statistics.
 */

const POR_PAGINA = 20;

type Props = { searchParams: Promise<{ ver?: string; buscar?: string; pagina?: string }> };

export default async function Bandeja({ searchParams }: Props) {
  const q = await searchParams;
  const supabase = await createClient();

  const { data: todos } = await supabase.from("orders").select("status");
  const cuenta = (estados: readonly string[]) =>
    estados.length ? (todos ?? []).filter((o) => estados.includes(o.status)).length : (todos ?? []).length;

  // Open on the first tray with work in it.
  const ver = BANDEJAS.find((b) => b.id === q.ver) ?? BANDEJAS.find((b) => b.estados.length && cuenta(b.estados) > 0) ?? BANDEJAS[4];
  const pagina = Math.max(1, Number(q.pagina) || 1);
  const buscar = (q.buscar ?? "").trim();

  let consulta = supabase
    .from("orders")
    .select("id, status, total_amount, created_at, customers (name, phone)", { count: "exact" });
  if (ver.estados.length) consulta = consulta.in("status", ver.estados as unknown as string[]);
  const numero = Number(buscar.replace(/\D/g, ""));
  if (buscar && numero) consulta = consulta.eq("id", numero);
  const { data: pedidos, count } = await consulta
    .order("created_at", { ascending: false })
    .range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1);
  const paginas = Math.max(1, Math.ceil((count ?? 0) / POR_PAGINA));

  const enlace = (cambios: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const v = { ver: ver.id, buscar: buscar || undefined, pagina: undefined, ...cambios };
    Object.entries(v).forEach(([k, x]) => x !== undefined && x !== "" && p.set(k, String(x)));
    return `/admin?${p}`;
  };

  return (
    <>
      <h1 className="text-headline md:text-display">Pedidos.</h1>

      <nav className="mt-8 flex gap-2 overflow-x-auto pb-1">
        {BANDEJAS.map((b) => {
          const n = cuenta(b.estados);
          const activa = b.id === ver.id;
          return (
            <Link
              key={b.id}
              href={enlace({ ver: b.id })}
              className={cn(
                "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-caption transition-[background-color,color,box-shadow] duration-(--duracion-rapida)",
                activa ? "bg-tinta text-porcelana" : "text-tinta-2 shadow-[inset_0_0_0_1px_var(--neutro-borde)] hover:bg-neutro-hover",
              )}
            >
              {b.nombre}
              <span className={cn("tabular-nums", activa ? "text-tinta-inversa-2" : "text-tinta-3")}>{n}</span>
            </Link>
          );
        })}
      </nav>

      <form action="/admin" className="mt-6">
        <input type="hidden" name="ver" value={ver.id} />
        <input
          name="buscar"
          defaultValue={buscar}
          placeholder="Buscar por número, ej. VIB-00042"
          className="w-full max-w-sm rounded-full bg-blanco px-5 py-2.5 text-body shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] outline-none transition-shadow duration-(--duracion-rapida) placeholder:text-tinta-3/70 focus:shadow-[inset_0_0_0_1.5px_var(--tinta)]"
        />
      </form>

      {!pedidos?.length ? (
        <p className="mt-16 text-body-lg text-tinta-2">
          {ver.estados.length ? "Nada pendiente aquí." : "No hay pedidos que coincidan."}
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-neutro-borde border-y border-neutro-borde">
          {pedidos.map((p) => {
            const c = Array.isArray(p.customers) ? p.customers[0] : p.customers;
            return (
              <li key={p.id}>
                <Link
                  href={`/admin/orders/${p.id}`}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-2 py-4 transition-colors duration-(--duracion-rapida) hover:bg-neutro-hover md:grid-cols-[120px_1fr_160px_110px_20px]"
                >
                  <span className="text-caption text-tinta-3 tabular-nums md:text-body">{referencia(p.id)}</span>
                  <span className="order-first col-span-2 truncate text-body-lg md:order-none md:col-span-1 md:text-body">
                    {c?.name ?? "Sin nombre"}
                  </span>
                  <span className="text-caption text-tinta-2">
                    {infoEstado(p.status).nombre} · {new Date(p.created_at).toLocaleDateString("es-CO", { day: "numeric", month: "short" })}
                  </span>
                  <span className="text-right tabular-nums">{precio(p.total_amount)}</span>
                  <span className="hidden text-tinta-3 md:block">›</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {paginas > 1 && (
        <div className="mt-6 flex items-center justify-between text-caption text-tinta-2">
          <span>
            Página {pagina} de {paginas}
          </span>
          <div className="flex gap-4">
            {pagina > 1 && <Link href={enlace({ pagina: pagina - 1 })}>‹ Anterior</Link>}
            {pagina < paginas && <Link href={enlace({ pagina: pagina + 1 })}>Siguiente ›</Link>}
          </div>
        </div>
      )}
    </>
  );
}
