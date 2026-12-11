import { cargarCatalogo, precio, productoPorSlug } from "@/lib/catalogo";
import { tarjetaOg, TAMANO_OG } from "@/lib/og";

export const alt = "Producto de Vibrancy Accesorios";
export const size = TAMANO_OG;
export const contentType = "image/png";
export const revalidate = 60;

export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const hallado = productoPorSlug(await cargarCatalogo(), (await params).slug);
  if (!hallado) return tarjetaOg({ sobre: "Vibrancy Accesorios", titulo: "Colección." });
  const { producto, seccion } = hallado;
  return tarjetaOg({ sobre: seccion.nombre, titulo: `${producto.nombre}.`, precio: precio(producto.precio), foto: producto.fotos[0] });
}
