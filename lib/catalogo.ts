/*
 * Everything Vibrancy sells, by section, as the store shows it. Pieces are customized and ordered
 * on WhatsApp, so this is the whole catalog: a new product is a new entry here, a new photo is a
 * path in `fotos`. Sales commissions and internal conditions never go in this file: it is public.
 */

const STORAGE = "https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public";

export interface Adicional {
  nombre: string;
  precio: number;
}

export interface Producto {
  slug: string;
  nombre: string;
  precio: number;
  /** One short line under the name, e.g. who it is for. */
  detalle?: string;
  /** What comes in the box. */
  incluye?: string[];
  /** A product-specific extra, said in one sentence. */
  nota?: string;
  /** Photos on lino background; the first is the cover. Empty until the photos are uploaded. */
  fotos: string[];
}

export interface Seccion {
  slug: string;
  /** Short name for menus and labels. */
  nombre: string;
  /** Page title, six words or fewer. */
  titulo: string;
  frase: string;
  adicionales?: Adicional[];
  productos: Producto[];
}

const FOTOGRABADO: Adicional = { nombre: "Fotograbado adicional", precio: 15_000 };
const CADENA = "Cadena";
const FOTOGRABADO_INCLUIDO = "Un fotograbado";

export const SECCIONES: Seccion[] = [
  {
    slug: "joyeria",
    nombre: "Dijes y relicarios",
    titulo: "Dijes y relicarios.",
    frase: "En acero, grabados con su nombre, su fecha o su foto.",
    adicionales: [FOTOGRABADO],
    productos: [
      { slug: "dije-girasol", nombre: "Dije girasol", precio: 76_000, incluye: [CADENA, FOTOGRABADO_INCLUIDO], fotos: [`${STORAGE}/girasol-images/girasol-cerrado-gold%20(1).png`] },
      { slug: "dije-sobre", nombre: "Dije sobre", precio: 66_000, incluye: [CADENA, FOTOGRABADO_INCLUIDO], fotos: [`${STORAGE}/letter-charm-images/sobre-dorado%20(1).jpg`] },
      { slug: "dije-libro", nombre: "Dije libro", precio: 96_000, incluye: [CADENA, FOTOGRABADO_INCLUIDO], fotos: [] },
      { slug: "dije-corazon-partido", nombre: "Dije corazón partido", precio: 70_000, fotos: [] },
      { slug: "relicario", nombre: "Relicario", precio: 58_000, fotos: [`${STORAGE}/relicarios-images/relicario-gold.png`, `${STORAGE}/relicarios-images/relicario-circle-gold.png`] },
      { slug: "dije-corazon", nombre: "Dije corazón", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-circular", nombre: "Dije circular", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-ovalado", nombre: "Dije ovalado", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-pareja", nombre: "Dije pareja", detalle: "Con alas o sin alas.", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-madre-e-hijo", nombre: "Dije madre e hijo", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-birrete-a-color", nombre: "Dije birrete a color", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-birrete-personalizado", nombre: "Dije birrete personalizado", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-balon", nombre: "Dije balón", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-placa-militar-grande", nombre: "Dije placa militar grande", precio: 56_000, incluye: [CADENA], fotos: [] },
      { slug: "dije-placa-militar-pequena", nombre: "Dije placa militar pequeña", precio: 56_000, incluye: [CADENA], fotos: [] },
    ],
  },
  {
    slug: "llaveros",
    nombre: "Llaveros",
    titulo: "Llaveros personalizados.",
    frase: "Una placa militar con los dijes que elijas.",
    adicionales: [FOTOGRABADO, { nombre: "Grabado adicional de texto o diseño", precio: 5_000 }],
    productos: [1, 2, 3, 4].map((n) => ({
      slug: `llavero-placa-militar-${n}-dije${n > 1 ? "s" : ""}`,
      nombre: `Placa militar + ${n} dije${n > 1 ? "s" : ""}`,
      precio: 47_000 + n * 10_000,
      fotos: n === 1 ? [`${STORAGE}/keychains-images/base/placa-grande-silver.png`] : [],
    })),
  },
  {
    slug: "esclavas-y-manillas",
    nombre: "Esclavas y manillas",
    titulo: "Esclavas y manillas.",
    frase: "Para llevar su nombre en la muñeca.",
    productos: [
      { slug: "esclava-individual", nombre: "Esclava individual", detalle: "Para adulto o bebé.", precio: 47_000, fotos: [] },
      { slug: "duo-de-esclavas", nombre: "Dúo de esclavas", precio: 77_000, fotos: [] },
      { slug: "esclava-infinito", nombre: "Esclava infinito", precio: 50_000, fotos: [] },
      { slug: "duo-de-esclavas-infinito", nombre: "Dúo de esclavas infinito", precio: 80_000, fotos: [] },
      { slug: "esclava-fotograbado-miradas", nombre: "Esclava con fotograbado de miradas", precio: 65_000, fotos: [] },
      { slug: "manilla-de-identificacion", nombre: "Manilla de identificación", precio: 55_000, fotos: [] },
      { slug: "manilla-imantada", nombre: "Manilla imantada", precio: 70_000, fotos: [] },
    ],
  },
  {
    slug: "argollas-y-anillos",
    nombre: "Argollas y anillos",
    titulo: "Argollas y anillos.",
    frase: "En acero, para prometer y celebrar.",
    productos: [
      { slug: "argolla-individual", nombre: "Argolla individual", precio: 47_000, fotos: [] },
      { slug: "duo-de-argollas", nombre: "Dúo de argollas", precio: 77_000, fotos: [] },
      { slug: "duo-de-argollas-de-promesa", nombre: "Dúo de argollas de promesa", precio: 85_000, fotos: [] },
      { slug: "anillo-de-charms", nombre: "Anillo de charms", precio: 47_000, fotos: [] },
    ],
  },
  {
    slug: "combos-de-accesorios",
    nombre: "Combos de accesorios",
    titulo: "Combos de accesorios.",
    frase: "Dos, tres o cuatro piezas para regalar juntas.",
    productos: [
      { slug: "duo-de-accesorios", nombre: "Dúo de accesorios", detalle: "Para adulto o bebé.", precio: 77_000, fotos: [] },
      { slug: "trio-de-accesorios", nombre: "Trío de accesorios", precio: 120_000, fotos: [] },
      { slug: "cuarteto-de-accesorios", nombre: "Cuarteto de accesorios", precio: 135_000, fotos: [] },
    ],
  },
  {
    slug: "combos-especiales",
    nombre: "Combos especiales",
    titulo: "Combos para regalar.",
    frase: "Un regalo completo, listo para entregar.",
    productos: [
      {
        slug: "combo-de-grado",
        nombre: "Combo de Grado",
        precio: 110_000,
        incluye: ["Peluche de oso a elección, de 25 a 30 cm", "Un accesorio en acero personalizado", "Una tarjeta personalizada"],
        nota: "Cada accesorio adicional cuesta $ 18.000.",
        fotos: [],
      },
      {
        slug: "combo-ejecutivo-de-lujo",
        nombre: "Combo Ejecutivo de Lujo",
        precio: 130_000,
        incluye: ["Agenda", "Bolígrafo", "Termo"],
        nota: "Agrega un llavero personalizado por $ 15.000.",
        fotos: [],
      },
    ],
  },
  {
    slug: "combos-deportivos",
    nombre: "Combos deportivos",
    titulo: "Para el hincha.",
    frase: "El reloj de su equipo, solo o con pulsera y llavero.",
    productos: [
      { slug: "reloj-de-equipo", nombre: "Reloj de equipo", precio: 55_000, fotos: [] },
      { slug: "reloj-de-equipo-y-llavero", nombre: "Reloj de equipo + llavero", precio: 70_000, fotos: [] },
      { slug: "reloj-de-equipo-y-pulsera", nombre: "Reloj de equipo + pulsera", precio: 75_000, fotos: [] },
      { slug: "reloj-de-equipo-pulsera-y-llavero", nombre: "Reloj de equipo + pulsera + llavero", precio: 90_000, fotos: [] },
    ],
  },
  {
    slug: "boligrafos-y-billeteras",
    nombre: "Bolígrafos y billeteras",
    titulo: "Bolígrafos y billeteras.",
    frase: "Detalles ejecutivos para regalar.",
    productos: [
      { slug: "boligrafo-clasico", nombre: "Bolígrafo clásico", precio: 58_000, incluye: ["Mina de repuesto", "Caja"], fotos: [] },
      { slug: "boligrafo-premium", nombre: "Bolígrafo premium", precio: 68_000, incluye: ["Mina de repuesto", "Caja"], fotos: [] },
      { slug: "billetera-en-cuero", nombre: "Billetera en cuero", precio: 76_000, fotos: [] },
    ],
  },
  {
    slug: "plata",
    nombre: "Línea en plata",
    titulo: "Línea en plata.",
    frase: "Anillos y relicario en plata, para las fechas que no se repiten.",
    productos: [
      { slug: "anillo-de-grado-en-plata", nombre: "Anillo de grado", precio: 185_000, fotos: [] },
      { slug: "anillo-de-quinceanera-en-plata", nombre: "Anillo de quinceañera", precio: 185_000, fotos: [] },
      { slug: "relicario-en-plata", nombre: "Relicario en plata", precio: 230_000, fotos: [] },
    ],
  },
];

export const seccionPorSlug = (slug: string) => SECCIONES.find((s) => s.slug === slug);

export function productoPorSlug(slug: string) {
  for (const seccion of SECCIONES) {
    const producto = seccion.productos.find((p) => p.slug === slug);
    if (producto) return { producto, seccion };
  }
  return undefined;
}

/** Old product ids (Supabase) and where each one lives now, so shared links keep working. */
export const PRODUCTOS_VIEJOS: Record<string, string> = {
  "1": "/producto/relicario",
  "2": "/producto/relicario",
  "3": "/coleccion/llaveros",
  "4": "/producto/dije-girasol",
  "5": "/coleccion",
  "6": "/producto/dije-sobre",
};

/** The section's cover: its first product with a photo. */
export const portadaDe = (s: Seccion) => s.productos.find((p) => p.fotos.length)?.fotos[0];

export const desdeDe = (s: Seccion) => Math.min(...s.productos.map((p) => p.precio));

export const precio = (n: number) => `$ ${new Intl.NumberFormat("es-CO").format(n)}`;

/** Delivery and shipping, as the customer needs to read them before writing. */
export const ENTREGA = [
  { titulo: "Listo en 2 días hábiles", detalle: "Como mínimo, porque cada pieza se hace a mano." },
  { titulo: "Envío gratis en Bogotá y Soacha", detalle: "Te lo llevamos sin costo." },
  { titulo: "Envíos a toda Colombia", detalle: "Con un anticipo de $ 15.000 que se descuenta del total, más el valor del envío." },
];
