"use client";

/*
 * Checkout on one page: delivery, payment method and the summary side by side. The order is
 * created only when the customer presses the single primary action, and Mercado Pago's URL comes
 * straight from our API response, never from the address bar.
 */

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";
import { toast } from "sonner";
import { clearCart } from "@/lib/local-cart";
import { precio } from "@/lib/piezas";
import { cn } from "@/lib/utils";
import { resumen, useBolsa } from "@/components/sistema/bolsa";
import { Boton, BotonEnlace } from "@/components/sistema/boton";
import { Precio, Revelar } from "@/components/sistema/movimiento";

type Metodo = "mercadopago" | "transferencia";

interface Entrega {
  name: string;
  phone: string;
  email: string;
  address: string;
  neighborhood: string;
  locality: string;
}

const vacia: Entrega = { name: "", phone: "", email: "", address: "", neighborhood: "", locality: "" };

/** Each rule returns the message to show, or null. Same rules the old form enforced. */
const reglas: Record<keyof Entrega, (v: string) => string | null> = {
  name: (v) => (v.trim().length > 2 ? null : "Escribe tu nombre completo."),
  phone: (v) => (v.replace(/\D/g, "").length >= 7 ? null : "Escribe un celular válido."),
  email: (v) => (!v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : "Revisa el correo."),
  address: (v) => (v.trim().length > 5 ? null : "Escribe la dirección completa."),
  neighborhood: () => null,
  locality: (v) => (v.trim().length > 2 ? null : "Escribe la ciudad o localidad."),
};

const MERCADO_PAGO = /(^|\.)mercadopago\.com(\.[a-z]{2})?$|(^|\.)mercadolibre\.com(\.[a-z]{2})?$/;

export default function Pagar() {
  const router = useRouter();
  const { items, lista } = useBolsa();
  const [datos, setDatos] = useState<Entrega>(vacia);
  const [tocados, setTocados] = useState<Partial<Record<keyof Entrega, boolean>>>({});
  const [metodo, setMetodo] = useState<Metodo>("mercadopago");
  const [enviando, setEnviando] = useState(false);

  const total = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const errores = Object.fromEntries(
    (Object.keys(reglas) as (keyof Entrega)[]).map((k) => [k, reglas[k](datos[k])]),
  ) as Record<keyof Entrega, string | null>;
  const valido = Object.values(errores).every((e) => !e);

  const campo = (k: keyof Entrega) => ({
    value: datos[k],
    error: tocados[k] ? errores[k] : null,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDatos((d) => ({ ...d, [k]: e.target.value })),
    onBlur: () => setTocados((t) => ({ ...t, [k]: true })),
  });

  const pagar = async () => {
    if (!valido) {
      setTocados(Object.fromEntries(Object.keys(reglas).map((k) => [k, true])));
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerData: {
            name: datos.name.trim(),
            phone: datos.phone.trim(),
            email: datos.email.trim() || null,
            address: datos.address.trim(),
            neighborhood: datos.neighborhood.trim() || null,
            locality: datos.locality.trim(),
          },
          items: items.map((i) => ({
            productId: i.productId,
            productVariantId: i.productVariantId ?? null,
            quantity: i.quantity,
            title: i.title,
            personalizationFront: i.personalizationFront ?? null,
            personalizationBack: i.personalizationBack ?? null,
            engravingFont: i.engravingFont ?? null,
            selectedAddons: i.selectedAddons ?? [],
            photos: i.photos ?? [],
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order_id || !data.access_token) throw new Error(data.error);

      if (metodo === "mercadopago") {
        const destino = new URL(data.init_point);
        if (destino.protocol !== "https:" || !MERCADO_PAGO.test(destino.hostname)) throw new Error();
        clearCart();
        window.location.assign(destino.toString());
      } else {
        clearCart();
        const q = new URLSearchParams({ order_id: String(data.order_id), token: data.access_token });
        router.push(`/checkout/transfer?${q}`);
      }
    } catch {
      toast("No pudimos crear tu pedido. Intenta de nuevo o escríbenos por WhatsApp.");
      setEnviando(false);
    }
  };

  if (!lista) return <div className="min-h-screen" />;

  if (!items.length && !enviando) {
    return (
      <div className="mx-auto max-w-[560px] px-5 pt-40 pb-32 text-center">
        <h1 className="text-headline md:text-display">Tu bolsa está vacía.</h1>
        <p className="mt-4 text-body-lg text-tinta-2">Elige una pieza y personalízala para empezar.</p>
        <BotonEnlace href="/coleccion" className="mt-8">
          Ver la colección
        </BotonEnlace>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1200px] gap-12 px-5 pt-28 pb-24 md:grid-cols-[1.2fr_1fr] md:gap-16 md:px-8 md:pt-36">
      <div>
        <Revelar>
          <h1 className="text-display md:text-hero">Pagar.</h1>
        </Revelar>

        <Revelar escalon={1} como="section" className="mt-12">
          <h2 className="text-title">
            Entrega. <span className="text-tinta-3">¿A dónde la enviamos?</span>
          </h2>
          <p className="mt-2 text-caption text-tinta-3">No necesitas crear una cuenta.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre completo" autoComplete="name" {...campo("name")} className="sm:col-span-2" />
            <Campo etiqueta="Celular" type="tel" inputMode="tel" autoComplete="tel" {...campo("phone")} />
            <Campo etiqueta="Correo" opcional type="email" autoComplete="email" {...campo("email")} />
            <Campo etiqueta="Dirección" autoComplete="street-address" {...campo("address")} className="sm:col-span-2" />
            <Campo etiqueta="Barrio" opcional {...campo("neighborhood")} />
            <Campo etiqueta="Ciudad o localidad" autoComplete="address-level2" {...campo("locality")} />
          </div>
        </Revelar>

        <Revelar escalon={2} como="section" className="mt-14 border-t border-neutro-borde pt-10">
          <h2 className="text-title">
            Pago. <span className="text-tinta-3">¿Cómo prefieres pagar?</span>
          </h2>
          <div className="mt-6 grid gap-3" role="radiogroup">
            <OpcionPago
              activa={metodo === "mercadopago"}
              onClick={() => setMetodo("mercadopago")}
              titulo="Mercado Pago"
              detalle="Tarjeta, PSE y otros medios. Pagas en el sitio seguro de Mercado Pago."
            />
            <OpcionPago
              activa={metodo === "transferencia"}
              onClick={() => setMetodo("transferencia")}
              titulo="Transferencia"
              detalle="Nequi o Daviplata. Nos envías el comprobante por WhatsApp."
            />
          </div>
        </Revelar>
      </div>

      {/* Summary: fixed beside the form, like the piece beside the questions. */}
      <aside className="md:sticky md:top-24 md:self-start">
        <Revelar escalon={1} className="rounded-xl bg-lino p-6 md:p-8">
          <h2 className="text-title">Tu pedido.</h2>
          <ul className="mt-6 space-y-5">
            {items.map((i) => (
              <li key={i.id} className="flex gap-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-porcelana">
                  {i.productImage && (
                    <Image src={i.productImage} alt="" fill sizes="64px" className="object-contain p-1 mix-blend-multiply" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3">
                    <p className="truncate font-medium">
                      {i.title}
                      {i.quantity > 1 && <span className="text-tinta-3"> × {i.quantity}</span>}
                    </p>
                    <p className="tabular-nums">{precio(i.unitPrice * i.quantity)}</p>
                  </div>
                  <p className="line-clamp-2 text-caption text-tinta-3">{resumen(i)}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-between border-t border-neutro-fuerte pt-5 text-body-lg">
            <span>Total</span>
            <Precio valor={total} />
          </div>
          <Boton onClick={pagar} disabled={enviando} className="mt-6 w-full">
            {enviando
              ? "Creando tu pedido…"
              : metodo === "mercadopago"
                ? `Pagar ${precio(total)}`
                : "Continuar a la transferencia"}
          </Boton>
          <p className="mt-4 text-center text-caption text-tinta-3">
            {metodo === "mercadopago"
              ? "Te llevamos a Mercado Pago para pagar de forma segura."
              : "Te mostramos los datos para transferir."}
          </p>
        </Revelar>
      </aside>
    </div>
  );
}

function Campo({
  etiqueta,
  opcional,
  error,
  className,
  ...props
}: ComponentProps<"input"> & { etiqueta: string; opcional?: boolean; error?: string | null }) {
  const id = `entrega-${etiqueta.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex justify-between text-label text-tinta-2">
        {etiqueta}
        {opcional && <span className="font-normal text-tinta-3">Opcional</span>}
      </label>
      <input
        id={id}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "w-full rounded-md bg-blanco px-4 py-3.5 text-body-lg outline-none transition-shadow duration-(--duracion-rapida)",
          error
            ? "shadow-[inset_0_0_0_1.5px_var(--error)]"
            : "shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] focus:shadow-[inset_0_0_0_1.5px_var(--tinta)]",
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both] text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function OpcionPago({
  activa,
  onClick,
  titulo,
  detalle,
}: {
  activa: boolean;
  onClick: () => void;
  titulo: string;
  detalle: string;
}) {
  return (
    <button
      role="radio"
      aria-checked={activa}
      onClick={onClick}
      className={cn(
        "flex items-start gap-4 rounded-lg bg-blanco p-5 text-left transition-[box-shadow,transform] duration-(--duracion-rapida) ease-(--ease-entrar) active:scale-[0.99]",
        activa
          ? "shadow-[inset_0_0_0_1.5px_var(--tinta)]"
          : "shadow-[inset_0_0_0_1px_var(--neutro-borde)] hover:shadow-[inset_0_0_0_1px_var(--neutro-fuerte)]",
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--neutro-fuerte)] transition-shadow duration-(--duracion-rapida)",
          activa && "shadow-[inset_0_0_0_6px_var(--tinta)]",
        )}
      />
      <span>
        <span className="block text-body-lg font-medium">{titulo}</span>
        <span className="mt-1 block text-caption text-tinta-2">{detalle}</span>
      </span>
    </button>
  );
}
