/*
 * The one vocabulary for an order's life. The customer's tracking page, the admin inbox, the
 * admin detail and the status API all read from here, so a status is named, explained and allowed
 * to move the same way everywhere.
 */

export type Estado =
  | "PENDING_PAYMENT"
  | "PENDING_TRANSFER"
  | "PAID"
  | "IN_PRODUCTION"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "PAYMENT_REJECTED";

export const ESTADOS_VALIDOS = [
  "PENDING_PAYMENT",
  "PENDING_TRANSFER",
  "PAID",
  "IN_PRODUCTION",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "PAYMENT_REJECTED",
] as const satisfies readonly Estado[];

/** Allowed moves. The status API enforces these; the admin only offers these. */
export const TRANSICIONES: Record<Estado, Estado[]> = {
  PENDING_PAYMENT: ["PAID", "PENDING_TRANSFER", "CANCELLED"],
  PENDING_TRANSFER: ["PAID", "CANCELLED"],
  PAID: ["IN_PRODUCTION", "CANCELLED"],
  IN_PRODUCTION: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
  PAYMENT_REJECTED: ["PENDING_PAYMENT"],
};

interface InfoEstado {
  /** Short name in the admin. */
  nombre: string;
  /** What the customer reads on their tracking page. */
  titulo: string;
  texto: string;
  /** Position on the customer's four steps (Pagado, Grabando, Enviado, Entregado). -1 before, -2 off the path. */
  paso: number;
  /** The one thing the shop does next, as the admin's primary action. */
  siguiente?: { estado: Estado; accion: string };
}

export const ESTADOS: Record<Estado, InfoEstado> = {
  PENDING_PAYMENT: {
    nombre: "Sin pagar",
    titulo: "Esperando tu pago.",
    texto: "Cuando se confirme el pago empezamos a preparar tu pieza.",
    paso: -1,
  },
  PENDING_TRANSFER: {
    nombre: "Transferencia por revisar",
    titulo: "Revisando tu transferencia.",
    texto: "Te confirmamos por WhatsApp apenas veamos el comprobante.",
    paso: -1,
    siguiente: { estado: "PAID", accion: "Confirmar pago" },
  },
  PAID: {
    nombre: "Pagado",
    titulo: "Pago confirmado.",
    texto: "Tu pieza entra a producción en breve.",
    paso: 0,
    siguiente: { estado: "IN_PRODUCTION", accion: "Empezar a grabar" },
  },
  IN_PRODUCTION: {
    nombre: "Grabando",
    titulo: "Estamos grabando tu pieza.",
    texto: "Te avisamos cuando salga hacia tu casa.",
    paso: 1,
    siguiente: { estado: "SHIPPED", accion: "Marcar como enviado" },
  },
  SHIPPED: {
    nombre: "Enviado",
    titulo: "Va en camino.",
    texto: "Tu pieza ya salió. Pronto llega a tu puerta.",
    paso: 2,
    siguiente: { estado: "DELIVERED", accion: "Marcar como entregado" },
  },
  DELIVERED: {
    nombre: "Entregado",
    titulo: "Entregada.",
    texto: "Esperamos que la disfrutes mucho.",
    paso: 3,
  },
  CANCELLED: {
    nombre: "Cancelado",
    titulo: "Pedido cancelado.",
    texto: "Si crees que es un error, escríbenos por WhatsApp.",
    paso: -2,
  },
  PAYMENT_REJECTED: {
    nombre: "Pago rechazado",
    titulo: "El pago fue rechazado.",
    texto: "Puedes intentarlo de nuevo o escribirnos por WhatsApp.",
    paso: -2,
  },
};

export const infoEstado = (s: string): InfoEstado => ESTADOS[s as Estado] ?? ESTADOS.PENDING_PAYMENT;

/** The admin inbox groups orders by what the shop has to do with them. */
export const BANDEJAS = [
  { id: "confirmar", nombre: "Por confirmar", estados: ["PENDING_TRANSFER"] },
  { id: "grabar", nombre: "Por grabar", estados: ["PAID"] },
  { id: "enviar", nombre: "Por enviar", estados: ["IN_PRODUCTION"] },
  { id: "camino", nombre: "En camino", estados: ["SHIPPED"] },
  { id: "todos", nombre: "Todos", estados: [] },
] as const satisfies readonly { id: string; nombre: string; estados: readonly Estado[] }[];

/** Accounts that can open /admin. Keep in sync with public.es_admin_catalogo() (supabase/catalogo.sql). */
export const ADMIN_EMAILS = ["vibrancyaccesorios@gmail.com", "admin@vibrancyaccesorios.com"];
export const esAdmin = (email?: string | null) => !!email && ADMIN_EMAILS.includes(email.toLowerCase());
