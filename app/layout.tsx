import type { Metadata } from "next";
import localFont from "next/font/local";
import { Cookie, Courgette } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AppLayout } from "@/components/layout/AppLayout";
import { cargarCatalogo } from "@/lib/catalogo";
import { PARA_AGENTES, SITIO, tiendaLd } from "@/lib/sitio";
import { DatosEstructurados } from "@/components/sistema/datos-estructurados";


export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  // Where agents find the whole catalog without parsing HTML.
  alternates: { types: PARA_AGENTES },
  openGraph: { siteName: "Vibrancy Accesorios", locale: "es_CO", type: "website" },
  title: { default: "Vibrancy · Arte hecho con amor", template: "%s · Vibrancy" },
  description: "Joyería, llaveros y regalos personalizados, grabados en Colombia. Pide el tuyo por WhatsApp.",
};

/* The only UI typeface (DESIGN.md › Tipografía). */
const general = localFont({
  src: [
    { path: "./fonts/GeneralSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/GeneralSans-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-general",
  display: "swap",
});

/* Engraving lettering, shown only on the piece preview. */
const cookie = Cookie({ subsets: ["latin"], weight: "400", variable: "--font-cookie", display: "swap" });
const courgette = Courgette({ subsets: ["latin"], weight: "400", variable: "--font-courgette", display: "swap" });

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${general.variable} ${cookie.variable} ${courgette.variable}`}>
      <body>
        <DatosEstructurados datos={tiendaLd()} />
        <AppLayout secciones={(await cargarCatalogo()).map(({ slug, nombre }) => ({ slug, nombre }))}>{children}</AppLayout>
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "var(--tinta)",
              color: "var(--porcelana)",
              border: "none",
              borderRadius: "14px",
              fontFamily: "var(--font-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
