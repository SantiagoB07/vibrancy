import { tarjetaOg, TAMANO_OG } from "@/lib/og";

export const alt = "Vibrancy Accesorios: joyería, llaveros y regalos personalizados";
export const size = TAMANO_OG;
export const contentType = "image/png";

export default function Imagen() {
  return tarjetaOg({ sobre: "Vibrancy Accesorios", titulo: "Joyería, llaveros y regalos personalizados." });
}
