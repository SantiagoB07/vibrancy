import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { infoEstado, TRANSICIONES, type Estado } from "@/lib/estados";
import { imagenDe, LETRAS, piezaPorId, precio } from "@/lib/piezas";
import { referencia } from "@/components/sistema/pedido";
import { enlacesFirmados } from "@/lib/fotos-servidor";
import { AccionesPedido } from "./AccionesPedido";

/*
 * One order, laid out as the work sheet to make it: what to engrave and with which letter, the
 * photos, the add-ons, where to send it, and the single next step.
 */

type Llavero = {
  base?: { color?: string; text?: string };
  helmet?: { color?: string; text?: string } | null;
  small?: { color?: string; text?: string } | null;
  moto?: { color?: string } | null;
  photoEngraving?: { hasPhoto?: boolean } | null;
  vectorDesign?: { name?: string; publicUrl?: string } | null;
};

const colorLlavero = (c?: string) => (c === "black" ? "negro" : "plateado");

function leerLlavero(json: string | null): Llavero | null {
  if (!json?.trim().startsWith("{")) return null;
  try {
    return JSON.parse(json) as Llavero;
  } catch {
    return null;
  }
}

export default async function DetallePedido({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const supabase = await createClient();

  const { data: pedido } = await supabase.from("orders").select("*").eq("id", id).single();
  if (!pedido) notFound();

  const [{ data: items }, { data: cliente }] = await Promise.all([
    supabase
      .from("order_items")
      .select("id, product_id, product_variant_id, quantity, unit_price, personalization_front, personalization_back, engraving_font, products (title)")
      .eq("order_id", id),
    pedido.customer_id
      ? supabase.from("customers").select("name, phone, email, address, neighborhood, locality").eq("id", pedido.customer_id).single()
      : Promise.resolve({ data: null }),
  ]);
  const ids = (items ?? []).map((i) => i.id);
  const varIds = (items ?? []).map((i) => i.product_variant_id).filter(Boolean);
  const [{ data: fotos }, { data: variantes }] = await Promise.all([
    ids.length
      ? supabase.from("order_item_photos").select("order_item_id, storage_path, position").in("order_item_id", ids).order("position")
      : Promise.resolve({ data: [] as { order_item_id: number; storage_path: string | null; position: number }[] }),
    varIds.length
      ? supabase.from("product_variants").select("id, name").in("id", varIds)
      : Promise.resolve({ data: [] as { id: number; name: string }[] }),
  ]);

  const enlaces = await enlacesFirmados((fotos ?? []).flatMap((f) => (f.storage_path ? [f.storage_path] : [])));
  const fotosVisibles = (fotos ?? []).flatMap((f) => {
    const url = f.storage_path ? enlaces.get(f.storage_path) : undefined;
    return url ? [{ ...f, url }] : [];
  });

  const estado = pedido.status as Estado;
  const info = infoEstado(estado);
  const telefono = String(cliente?.phone ?? "").replace(/\D/g, "");
  const whatsapp = telefono ? `https://wa.me/${telefono.length === 10 ? `57${telefono}` : telefono}` : null;

  return (
    <>
      <Link href="/admin" className="text-caption text-tinta-2 transition-colors duration-(--duracion-rapida) hover:text-tinta">
        ‹ Pedidos
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-caption text-tinta-3">
            {referencia(pedido.id)} ·{" "}
            {new Date(pedido.created_at).toLocaleString("es-CO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
          </p>
          <h1 className="mt-1 text-headline md:text-display">{info.nombre}.</h1>
          <p className="mt-2 text-body-lg text-tinta-2">
            {precio(pedido.total_amount)}
            {pedido.payment_method && ` · ${pedido.payment_method === "transfer" ? "Transferencia" : "Mercado Pago"}`}
            {pedido.tracking_number && ` · Guía ${pedido.tracking_number}`}
          </p>
        </div>
        <AccionesPedido id={pedido.id} siguiente={info.siguiente} otras={TRANSICIONES[estado] ?? []} />
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-[1.6fr_1fr]">
        <section>
          <h2 className="mb-4 text-title">Qué hacer.</h2>
          <div className="space-y-4">
            {(items ?? []).map((it) => {
              const pieza = piezaPorId(it.product_id);
              const titulo = (Array.isArray(it.products) ? it.products[0] : it.products)?.title;
              const variante = variantes?.find((v) => v.id === it.product_variant_id)?.name;
              const letra = LETRAS.find((l) => l.id === it.engraving_font);
              const llavero = leerLlavero(it.personalization_back);
              const susFotos = fotosVisibles.filter((f) => f.order_item_id === it.id);
              const texto = llavero ? llavero.base?.text : it.personalization_front;
              return (
                <article key={it.id} className="rounded-lg bg-blanco p-5 shadow-[inset_0_0_0_1px_var(--neutro-borde)]">
                  <div className="flex gap-4">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-lino">
                      {pieza && <Image src={imagenDe(pieza) ?? ""} alt="" fill sizes="64px" className="object-contain p-1.5 mix-blend-multiply" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <p className="text-body-lg font-medium">
                          {pieza?.nombre ?? titulo}
                          {it.quantity > 1 && <span className="text-granate"> × {it.quantity}</span>}
                        </p>
                        <p className="tabular-nums">{precio(it.unit_price * it.quantity)}</p>
                      </div>
                      <p className="text-caption text-tinta-3">
                        {[variante, letra && `Letra ${letra.nombre.toLowerCase()}`].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-5 space-y-3 text-body">
                    {texto && (
                      <Dato k={llavero ? "Mensaje de la placa" : "Frente"}>
                        <span className="whitespace-pre-line text-[19px]" style={{ fontFamily: letra?.css }}>
                          {texto}
                        </span>
                      </Dato>
                    )}
                    {!llavero && it.personalization_back && (
                      <Dato k="Reverso">
                        <span className="whitespace-pre-line text-[19px]" style={{ fontFamily: letra?.css }}>
                          {it.personalization_back}
                        </span>
                      </Dato>
                    )}
                    {llavero?.helmet && <Dato k="Dije casco">{`${colorLlavero(llavero.helmet.color)}${llavero.helmet.text ? ` · “${llavero.helmet.text}”` : ""}`}</Dato>}
                    {llavero?.small && <Dato k="Placa pequeña">{`${colorLlavero(llavero.small.color)}${llavero.small.text ? ` · “${llavero.small.text}”` : ""}`}</Dato>}
                    {llavero?.moto && <Dato k="Dije moto">{colorLlavero(llavero.moto.color)}</Dato>}
                    {llavero?.photoEngraving && <Dato k="Fotograbado">{susFotos.length ? "Foto abajo" : "Sin foto: pedirla por WhatsApp"}</Dato>}
                    {llavero?.vectorDesign?.publicUrl && (
                      <Dato k="Ilustración">
                        {/* eslint-disable-next-line @next/next/no-img-element -- design file preview */}
                        <img src={llavero.vectorDesign.publicUrl} alt={llavero.vectorDesign.name ?? ""} className="h-16 w-auto" />
                      </Dato>
                    )}
                  </dl>

                  {pieza?.pasos.some((p) => p.tipo === "fotos") && !susFotos.length && (
                    <p className="mt-4 rounded-md bg-granate-suave px-4 py-3 text-caption text-granate">
                      Sin fotos: las enviarán por WhatsApp.
                    </p>
                  )}
                  {susFotos.length > 0 && (
                    <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {susFotos.map((f) => (
                        <a
                          key={f.storage_path}
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative aspect-square overflow-hidden rounded-md bg-lino"
                          title="Abrir la foto en tamaño completo"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- customer upload */}
                          <img src={f.url} alt={`Foto ${f.position}`} className="size-full object-cover" />
                          <span className="absolute bottom-1 left-1 rounded-full bg-tinta/70 px-2 text-[11px] text-blanco">{f.position}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <aside className="space-y-8">
          <section>
            <h2 className="mb-4 text-title">Enviar a.</h2>
            {cliente ? (
              <div className="rounded-lg bg-blanco p-5 text-body shadow-[inset_0_0_0_1px_var(--neutro-borde)]">
                <p className="font-medium">{cliente.name}</p>
                <p className="mt-1 text-tinta-2">
                  {cliente.address}
                  {cliente.neighborhood && `, ${cliente.neighborhood}`}
                </p>
                <p className="text-tinta-2">{cliente.locality}</p>
                <div className="mt-4 space-y-1 text-caption">
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="block text-granate hover:text-granate-hover">
                      WhatsApp {cliente.phone} ›
                    </a>
                  )}
                  {cliente.email && (
                    <a href={`mailto:${cliente.email}`} className="block text-tinta-2 hover:text-tinta">
                      {cliente.email}
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-body text-tinta-2">Este pedido no tiene datos de entrega.</p>
            )}
          </section>
          <section>
            <h2 className="mb-2 text-title">Lo que ve quien compró.</h2>
            <p className="text-caption text-tinta-3">“{info.titulo}” {info.texto}</p>
            <Link
              href={`/mi-pedido/${pedido.id}?token=${pedido.access_token}`}
              target="_blank"
              className="mt-3 inline-block text-caption text-granate hover:text-granate-hover"
            >
              Abrir su página de seguimiento ›
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}

function Dato({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-4 border-t border-neutro-borde pt-3">
      <dt className="text-caption text-tinta-3">{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}
