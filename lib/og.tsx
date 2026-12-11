import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/*
 * The preview card WhatsApp, Instagram and search engines show for a link. One layout for the
 * store, a section and a product: the piece (or the logo) on lino, the words on porcelain.
 */

export const TAMANO_OG = { width: 1200, height: 630 };

const C = { porcelana: "#f7f3ee", lino: "#efe8df", tinta: "#1b1612", tinta2: "#4a4038", tinta3: "#6e6257", granate: "#6b1e2e" };

let logo: Promise<string> | null = null;
const logoVibrancy = () =>
  (logo ??= readFile(join(process.cwd(), "public/images/vibrancy-logo.png")).then(
    (b) => `data:image/png;base64,${b.toString("base64")}`,
  ));

/** Satori draws PNG and JPEG only; anything else falls back to the logo. */
const dibujable = (url?: string) => !!url && /\.(png|jpe?g)(\?|$)/i.test(url);

export async function tarjetaOg({
  sobre,
  titulo,
  precio,
  foto,
}: {
  sobre: string;
  titulo: string;
  precio?: string;
  foto?: string;
}) {
  const imagen = dibujable(foto) ? foto! : await logoVibrancy();
  const esLogo = !dibujable(foto);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: C.porcelana }}>
        <div style={{ display: "flex", width: 560, height: "100%", background: C.lino, alignItems: "center", justifyContent: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imagen}
            alt=""
            style={{ width: esLogo ? 300 : 460, height: esLogo ? 233 : 460, objectFit: "contain" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 56px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 26, color: C.tinta3 }}>{sobre}</div>
            <div style={{ fontSize: titulo.length > 28 ? 56 : 68, lineHeight: 1.05, color: C.tinta, marginTop: 18, letterSpacing: -2 }}>
              {titulo}
            </div>
            {precio && <div style={{ fontSize: 40, color: C.tinta, marginTop: 28 }}>{precio}</div>}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                background: C.granate,
                color: "#fff",
                fontSize: 26,
                padding: "14px 28px",
                borderRadius: 999,
              }}
            >
              Personaliza por WhatsApp
            </div>
            <div style={{ fontSize: 24, color: C.tinta2, marginTop: 22 }}>vibrancyaccesorios.com · Arte hecho con amor</div>
          </div>
        </div>
      </div>
    ),
    TAMANO_OG,
  );
}
