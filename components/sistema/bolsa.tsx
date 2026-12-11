"use client";

/*
 * The bag: one place that owns adding, the flight of the piece, the count and the drawer.
 * A product page only calls `agregar(item, imagenDeLaPieza)`; how the store answers is decided here
 * once, so every piece is added the same way.
 */

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  addToCart,
  getCart,
  removeFromCart,
  updateQuantity,
  type LocalCartItem,
} from "@/lib/local-cart";
import { precio } from "@/lib/piezas";
import { BotonEnlace } from "./boton";
import { volar } from "./movimiento";

type NuevoItem = Omit<LocalCartItem, "id" | "addedAt">;

interface BolsaCtx {
  items: LocalCartItem[];
  cantidad: number;
  abrir: () => void;
  agregar: (item: NuevoItem, origen?: HTMLElement | null) => Promise<void>;
  iconoRef: React.RefObject<HTMLButtonElement | null>;
  latido: number;
  /** False until the bag is read from localStorage, so pages don't flash "empty". */
  lista: boolean;
}

const Ctx = createContext<BolsaCtx | null>(null);

export function useBolsa() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBolsa va dentro de <BolsaProvider>");
  return c;
}

export function BolsaProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<LocalCartItem[]>([]);
  const [abierta, setAbierta] = useState(false);
  const [latido, setLatido] = useState(0);
  const [lista, setLista] = useState(false);
  const iconoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const leer = () => setItems(getCart());
    leer();
    setLista(true);
    window.addEventListener("cart-updated", leer);
    const otraPestana = (e: StorageEvent) => e.key === "vibrancy_cart" && leer();
    window.addEventListener("storage", otraPestana);
    return () => {
      window.removeEventListener("cart-updated", leer);
      window.removeEventListener("storage", otraPestana);
    };
  }, []);

  const agregar = useCallback(async (item: NuevoItem, origen?: HTMLElement | null) => {
    if (origen && iconoRef.current) await volar(origen, iconoRef.current);
    addToCart(item);
    setLatido((n) => n + 1);
    setAbierta(true);
  }, []);

  const cantidad = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <Ctx.Provider value={{ items, cantidad, abrir: () => setAbierta(true), agregar, iconoRef, latido, lista }}>
      {children}
      <Cajon abierta={abierta} onOpenChange={setAbierta} items={items} />
    </Ctx.Provider>
  );
}

function Cajon({
  abierta,
  onOpenChange,
  items,
}: {
  abierta: boolean;
  onOpenChange: (v: boolean) => void;
  items: LocalCartItem[];
}) {
  const total = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  return (
    <Dialog.Root open={abierta} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="cajon-fondo fixed inset-0 z-50 bg-tinta/30" />
        <Dialog.Content className="cajon fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-porcelana shadow-flotante outline-none">
          <div className="flex items-center justify-between px-7 pt-7 pb-5">
            <Dialog.Title className="text-title">Tu bolsa.</Dialog.Title>
            <Dialog.Close
              className="grid size-10 place-items-center rounded-full text-tinta-2 transition-colors duration-(--duracion-rapida) hover:bg-neutro-hover"
              aria-label="Cerrar la bolsa"
            >
              <X className="size-5" strokeWidth={1.5} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Piezas que has agregado</Dialog.Description>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-7 text-center">
              <p className="text-body-lg text-tinta-2">Tu bolsa está vacía.</p>
              <BotonEnlace href="/coleccion" variante="secundario" onClick={() => onOpenChange(false)}>
                Ver la colección
              </BotonEnlace>
            </div>
          ) : (
            <>
              <ul className="flex-1 overflow-y-auto px-7">
                {items.map((item, i) => (
                  <li
                    key={item.id}
                    className="animate-revelar flex gap-4 border-t border-neutro-borde py-5"
                    style={{ animationDelay: `calc(var(--revelar-escalon) * ${Math.min(i, 6) + 2})` }}
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-lino">
                      {item.productImage && (
                        <Image src={item.productImage} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex justify-between gap-3">
                        <p className="truncate font-medium">{item.title}</p>
                        <p className="tabular-nums">{precio(item.unitPrice * item.quantity)}</p>
                      </div>
                      <p className="line-clamp-2 text-caption text-tinta-3">{resumen(item)}</p>
                      <div className="mt-auto flex items-center gap-4 pt-2 text-caption">
                        <Cantidad item={item} />
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-tinta-3 underline-offset-4 transition-colors duration-(--duracion-rapida) hover:text-tinta hover:underline"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-neutro-borde px-7 pt-5 pb-7">
                <div className="mb-5 flex justify-between text-body-lg">
                  <span>Total</span>
                  <span className="tabular-nums">{precio(total)}</span>
                </div>
                <BotonEnlace href="/cart" className="w-full" onClick={() => onOpenChange(false)}>
                  Ir a pagar
                </BotonEnlace>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Cantidad({ item }: { item: LocalCartItem }) {
  const btn =
    "grid size-7 place-items-center rounded-full text-tinta-2 transition-colors duration-(--duracion-rapida) hover:bg-neutro-hover";
  return (
    <div className="flex items-center gap-1 rounded-full shadow-[inset_0_0_0_1px_var(--neutro-borde)]">
      <button className={btn} onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Una menos">
        −
      </button>
      <span className="min-w-4 text-center tabular-nums">{item.quantity}</span>
      <button className={btn} onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Una más">
        +
      </button>
    </div>
  );
}

/** One line that tells the customer it is *their* piece: metal, engraving, photos. */
export function resumen(item: LocalCartItem) {
  const partes: string[] = [];
  if (item.variantName) partes.push(item.variantName);
  if (item.personalizationFront) partes.push(`“${item.personalizationFront.replace(/\n/g, " ")}”`);
  if (item.detalles?.length) partes.push(...item.detalles);
  if (item.photos?.length) partes.push(`${item.photos.length} ${item.photos.length === 1 ? "foto" : "fotos"}`);
  return partes.join(" · ");
}
