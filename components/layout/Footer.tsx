import Link from "next/link";
import { CONTACT, SOCIAL_LINKS } from "@/lib/constants";

export function Footer() {
  const col = "flex flex-col gap-2.5 text-caption text-tinta-2";
  const enlace = "transition-colors duration-(--duracion-rapida) hover:text-tinta";
  return (
    <footer className="border-t border-neutro-borde bg-porcelana">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-8">
        <div>
          <p className="text-title">Vibrancy.</p>
          <p className="mt-2 max-w-[28ch] text-caption text-tinta-3">
            Joyería personalizada, grabada en Colombia.
          </p>
        </div>
        <div className={col}>
          <p className="text-label text-tinta">Colección</p>
          <Link className={enlace} href="/coleccion#relicarios">Relicarios</Link>
          <Link className={enlace} href="/coleccion#dijes">Dijes</Link>
          <Link className={enlace} href="/coleccion#mascotas">Mascotas</Link>
          <Link className={enlace} href="/coleccion#llaveros">Llaveros</Link>
        </div>
        <div className={col}>
          <p className="text-label text-tinta">Ayuda</p>
          <a className={enlace} href={SOCIAL_LINKS.WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className={enlace} href={`mailto:${CONTACT.EMAIL}`}>{CONTACT.EMAIL}</a>
        </div>
        <div className={col}>
          <p className="text-label text-tinta">Síguenos</p>
          <a className={enlace} href={SOCIAL_LINKS.INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
      </div>
      <div className="mx-auto max-w-[1200px] px-5 pb-8 text-caption text-tinta-3 md:px-8">
        © {new Date().getFullYear()} Vibrancy Accesorios
      </div>
    </footer>
  );
}
