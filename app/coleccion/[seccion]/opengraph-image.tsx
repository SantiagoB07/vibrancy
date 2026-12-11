import { cargarCatalogo, desdeDe, portadaDe, precio, seccionPorSlug } from "@/lib/catalogo";
import { tarjetaOg, TAMANO_OG } from "@/lib/og";

export const alt = "Sección de la colección Vibrancy";
export const size = TAMANO_OG;
export const contentType = "image/png";
export const revalidate = 60;

export default async function Imagen({ params }: { params: Promise<{ seccion: string }> }) {
  const s = seccionPorSlug(await cargarCatalogo(), (await params).seccion);
  if (!s) return tarjetaOg({ sobre: "Vibrancy Accesorios", titulo: "Colección." });
  return tarjetaOg({ sobre: "Vibrancy Accesorios", titulo: s.titulo, precio: `Desde ${precio(desdeDe(s))}`, foto: portadaDe(s) });
}
