import { CONTACT, SOCIAL_LINKS } from "@/lib/constants";

export function Footer() {
  const enlace = "transition-colors duration-(--duracion-rapida) hover:text-tinta";
  return (
    <footer className="border-t border-neutro-borde bg-porcelana">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-10 text-caption text-tinta-2 md:px-8">
        <p className="text-tinta-3">© {new Date().getFullYear()} Vibrancy Accesorios</p>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <a className={enlace} href={SOCIAL_LINKS.WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className={enlace} href={SOCIAL_LINKS.INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a className={enlace} href={`mailto:${CONTACT.EMAIL}`}>{CONTACT.EMAIL}</a>
        </nav>
      </div>
    </footer>
  );
}
