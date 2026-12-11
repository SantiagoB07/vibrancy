/*
 * Every piece Vibrancy sells, described as configuration. The product page, the catalog card, the
 * admin and the order read from here, so a new piece is a new entry, not a new component
 * (DESIGN.md › Producto). Prices, names and variants still come from Supabase; this file only says
 * how a piece is shown and what the customer is asked.
 */

const STORAGE = "https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public";

export type MetalId = "oro" | "plata" | "rosa" | "negro";

export const METALES: Record<MetalId, { nombre: string; muestra: string }> = {
  oro: { nombre: "Dorado", muestra: "var(--metal-oro)" },
  plata: { nombre: "Plateado", muestra: "var(--metal-plata)" },
  rosa: { nombre: "Oro rosa", muestra: "linear-gradient(135deg,#f3d3cf,#c98c86 55%,#9e6260)" },
  negro: { nombre: "Negro", muestra: "linear-gradient(135deg,#55504c,#2a2623 55%,#110f0e)" },
};

/** Supabase variant names are free text ("Gold", "Llavero base negro"); this reads the metal. */
export function metalDeVariante(nombre: string): MetalId {
  const n = nombre.toLowerCase();
  if (n.includes("rose") || n.includes("rosa")) return "rosa";
  if (n.includes("silver") || n.includes("plat")) return "plata";
  if (n.includes("negro") || n.includes("black")) return "negro";
  return "oro";
}

export interface CampoGrabado {
  /** Where it lands in the order: personalization_front or personalization_back. */
  clave: "front" | "back";
  etiqueta: string;
  ejemplo: string;
  max: number;
  /** Lines the engraving allows. */
  lineas?: number;
  /** Characters per line, when the plate limits each line rather than the whole text. */
  maxPorLinea?: number;
}

/** An optional add-on priced in Supabase's product_addons, matched by `clave` = addon_key. */
export interface Extra {
  clave: string;
  nombre: string;
  detalle: string;
  /** Photo of the add-on per metal; also lets the customer pick its metal. */
  imagenes?: Partial<Record<MetalId, string>>;
  texto?: { etiqueta: string; ejemplo: string; max: number };
  /** Asks for one photo (photo engraving). */
  foto?: boolean;
  /** Replaces the main engraving, so that question is no longer required. */
  reemplazaGrabado?: boolean;
}

export type Paso =
  | { tipo: "metal"; pregunta: string }
  | { tipo: "grabado"; pregunta: string; campos: CampoGrabado[] }
  | { tipo: "fotos"; pregunta: string; cantidad: number }
  | { tipo: "extras"; pregunta: string; extras: Extra[] }
  /** Optional illustration engraved with the text; files come from a public storage bucket. */
  | { tipo: "diseno"; pregunta: string; bucket: string };

export interface Pieza {
  id: number;
  /** Short name for titles and the order. The long Supabase title stays for the order. */
  nombre: string;
  /** One line under the name: what it is for, not what it is made of. */
  promesa: string;
  categoria: "Relicarios" | "Dijes" | "Mascotas" | "Llaveros";
  /** Photo per metal on lino background; `base` when the piece has no metal choice. */
  imagenes: Partial<Record<MetalId | "base", string>>;
  pasos: Paso[];
}

/** Engraving lettering. These are product material shown on the piece, not UI typography. */
export const LETRAS = [
  { id: "COOKIE", nombre: "Manuscrita", css: "var(--font-cookie), cursive" },
  { id: "COURGETTE", nombre: "Cursiva", css: "var(--font-courgette), cursive" },
  { id: "GEORGIA", nombre: "Clásica", css: "Georgia, 'Times New Roman', serif" },
] as const;
export type LetraId = (typeof LETRAS)[number]["id"];

export const PIEZAS: Pieza[] = [
  {
    id: 1,
    nombre: "Relicario Corazón",
    promesa: "Dos fotos y una frase, cerca del corazón.",
    categoria: "Relicarios",
    imagenes: {
      oro: `${STORAGE}/relicarios-images/relicario-gold.png`,
      plata: `${STORAGE}/relicarios-images/relicario-silver.png`,
    },
    pasos: [
      { tipo: "metal", pregunta: "Metal. ¿Cuál prefieres?" },
      {
        tipo: "grabado",
        pregunta: "Grabado. ¿Qué quieres que diga?",
        campos: [
          { clave: "front", etiqueta: "Frente", ejemplo: "Siempre juntos", max: 15 },
          { clave: "back", etiqueta: "Reverso", ejemplo: "12 · 05 · 2019", max: 15 },
        ],
      },
      { tipo: "fotos", pregunta: "Fotos. ¿A quién llevas dentro?", cantidad: 2 },
    ],
  },
  {
    id: 2,
    nombre: "Relicario Clásico",
    promesa: "El relicario redondo de siempre, con tu historia.",
    categoria: "Relicarios",
    imagenes: {
      oro: `${STORAGE}/relicarios-images/relicario-circle-gold.png`,
      plata: `${STORAGE}/relicarios-images/relicario-circle-silver.png`,
    },
    pasos: [
      { tipo: "metal", pregunta: "Metal. ¿Cuál prefieres?" },
      {
        tipo: "grabado",
        pregunta: "Grabado. ¿Qué quieres que diga?",
        campos: [
          { clave: "front", etiqueta: "Anverso", ejemplo: "Mi mundo", max: 15 },
          { clave: "back", etiqueta: "Reverso", ejemplo: "Te amo, mamá", max: 15 },
        ],
      },
      { tipo: "fotos", pregunta: "Fotos. ¿A quién llevas dentro?", cantidad: 2 },
    ],
  },
  {
    id: 4,
    nombre: "Dije Girasol",
    promesa: "Se abre y guarda dos frases por dentro.",
    categoria: "Dijes",
    imagenes: {
      oro: `${STORAGE}/girasol-images/girasol-cerrado-gold%20(1).png`,
      plata: `${STORAGE}/girasol-images/girasol-cerrado-silver%20(1).png`,
    },
    pasos: [
      { tipo: "metal", pregunta: "Metal. ¿Cuál prefieres?" },
      {
        tipo: "grabado",
        pregunta: "Grabado. ¿Qué guarda por dentro?",
        campos: [
          { clave: "front", etiqueta: "Cara 1", ejemplo: "Eres mi sol en los días nublados", max: 95 },
          { clave: "back", etiqueta: "Cara 2", ejemplo: "Gracias por existir", max: 95 },
        ],
      },
    ],
  },
  {
    id: 6,
    nombre: "Dije Carta",
    promesa: "Un mensaje secreto, solo para quien lo abre.",
    categoria: "Dijes",
    imagenes: {
      oro: `${STORAGE}/letter-charm-images/sobre-dorado%20(1).jpg`,
      plata: `${STORAGE}/letter-charm-images/sobre-plateado%20(1).jpg`,
      rosa: `${STORAGE}/letter-charm-images/sobre-rosado%20(1).jpg`,
    },
    pasos: [
      { tipo: "metal", pregunta: "Metal. ¿Cuál prefieres?" },
      {
        tipo: "grabado",
        pregunta: "Mensaje. ¿Qué dice la carta?",
        campos: [{ clave: "front", etiqueta: "Mensaje", ejemplo: "Te elegiría en cada vida", max: 50 }],
      },
    ],
  },
  {
    id: 5,
    nombre: "Placa para Mascota",
    promesa: "Su nombre y tu número, para que siempre vuelva.",
    categoria: "Mascotas",
    imagenes: { base: "/images/pet-tag-removebg-preview.png" },
    pasos: [
      {
        tipo: "grabado",
        pregunta: "Grabado. ¿Qué lleva su placa?",
        campos: [
          { clave: "front", etiqueta: "Nombre", ejemplo: "Luna", max: 31, lineas: 2, maxPorLinea: 15 },
          { clave: "back", etiqueta: "Reverso", ejemplo: "316 048 9911", max: 31, lineas: 2, maxPorLinea: 15 },
        ],
      },
    ],
  },
  {
    id: 3,
    nombre: "Llavero Moto",
    promesa: "Para el que vive en dos ruedas.",
    categoria: "Llaveros",
    imagenes: {
      plata: `${STORAGE}/keychains-images/base/placa-grande-silver.png`,
      negro: `${STORAGE}/keychains-images/base/placa-grande-black.png`,
      base: `${STORAGE}/product-images/img_llavero_1.jpg`,
    },
    pasos: [
      { tipo: "metal", pregunta: "Placa. ¿De qué color?" },
      {
        tipo: "extras",
        pregunta: "Extras. ¿Qué más lleva?",
        extras: [
          {
            clave: "helmet",
            nombre: "Dije casco",
            detalle: "Con una inicial o un nombre corto.",
            imagenes: { plata: `${STORAGE}/keychains-images/helmet/helmet-silver.png`, negro: `${STORAGE}/keychains-images/helmet/helmet-black.png` },
            texto: { etiqueta: "Texto del casco", ejemplo: "Nancy", max: 20 },
          },
          {
            clave: "small",
            nombre: "Placa pequeña",
            detalle: "Para una fecha o unas iniciales.",
            imagenes: { plata: `${STORAGE}/keychains-images/small/small-silver.png`, negro: `${STORAGE}/keychains-images/small/small-black.png` },
            texto: { etiqueta: "Texto de la placa", ejemplo: "17 · 01 · 2022", max: 60 },
          },
          {
            clave: "moto",
            nombre: "Dije moto",
            detalle: "Una moto en miniatura.",
            imagenes: { plata: `${STORAGE}/keychains-images/moto/moto-silver.png`, negro: `${STORAGE}/keychains-images/moto/moto-black.png` },
          },
          {
            clave: "photo_engraving",
            nombre: "Fotograbado",
            detalle: "Grabamos una foto en la placa en lugar del mensaje.",
            foto: true,
            reemplazaGrabado: true,
          },
        ],
      },
      {
        tipo: "grabado",
        pregunta: "Mensaje. ¿Qué dice la placa?",
        campos: [{ clave: "front", etiqueta: "Mensaje", ejemplo: "Conduce con cuidado,\nte espero en casa.", max: 165, lineas: 8 }],
      },
      { tipo: "diseno", pregunta: "Diseño. ¿Le agregamos una ilustración?", bucket: "designs_keychain" },
    ],
  },
];

export function piezaPorId(id: number | string): Pieza | undefined {
  return PIEZAS.find((p) => p.id === Number(id));
}

export function imagenDe(pieza: Pieza, metal?: MetalId): string | undefined {
  return (metal && pieza.imagenes[metal]) || pieza.imagenes.base || pieza.imagenes.oro;
}

export const precio = (n: number) => `$ ${new Intl.NumberFormat("es-CO").format(n)}`;
