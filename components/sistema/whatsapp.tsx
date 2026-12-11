"use client";

import type { ReactNode } from "react";
import { enlaceWhatsApp } from "@/lib/constants";
import { claseBoton } from "./boton";

export type OrigenClic = "inicio" | "producto";

/**
 * Every "write us on WhatsApp" link in the store. Besides opening the chat it records the click
 * (which product, from where) so the admin can see what brings conversations. The record is
 * fire-and-forget: it never delays or blocks the chat.
 */
export function EnlaceWhatsApp({
  texto,
  origen,
  producto,
  variante,
  className,
  children,
}: {
  texto: string;
  origen: OrigenClic;
  producto?: string;
  variante?: "principal" | "secundario" | "enlace";
  className?: string;
  children: ReactNode;
}) {
  const registrar = () => {
    try {
      fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/catalogo_clics`, {
        method: "POST",
        keepalive: true,
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ origen, producto: producto ?? null }),
      }).catch(() => {});
    } catch {
      // Counting is a nice-to-have; the chat must open regardless.
    }
  };

  return (
    <a
      href={enlaceWhatsApp(texto)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={registrar}
      className={variante ? claseBoton(variante, className) : className}
    >
      {children}
    </a>
  );
}
