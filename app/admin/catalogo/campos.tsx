"use client";

import Image from "next/image";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { aSlug, BUCKET_CATALOGO } from "@/lib/catalogo";
import { cn } from "@/lib/utils";

/* The admin form's controls: same tokens as the store, one look for every field. */

export const estiloCampo =
  "w-full rounded-lg bg-blanco px-4 py-3 text-body shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] outline-none transition-shadow duration-(--duracion-rapida) placeholder:text-tinta-3/70 focus:shadow-[inset_0_0_0_1.5px_var(--tinta)]";

export function Campo({ etiqueta, ayuda, children }: { etiqueta: string; ayuda?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-label text-tinta">{etiqueta}</span>
      <div className="mt-2">{children}</div>
      {ayuda && <span className="mt-1.5 block text-caption text-tinta-3">{ayuda}</span>}
    </label>
  );
}

export const Entrada = (props: ComponentProps<"input">) => <input {...props} className={cn(estiloCampo, props.className)} />;
export const Area = (props: ComponentProps<"textarea">) => (
  <textarea rows={3} {...props} className={cn(estiloCampo, "resize-y", props.className)} />
);

const MAX_MB = 25;
const LADO_MAX = 2000;

/**
 * Phone photos weigh 5–10 MB; the store needs about 300 KB. Every photo is resized to at most
 * 2000 px on its longest side and saved as JPEG on white (the store blends it with `darken` over lino,
 * so white, or any backdrop lighter than lino, reads as the background). JPEG also keeps share previews working: they can't draw WebP.
 */
async function prepararFoto(archivo: File): Promise<File> {
  let imagen: ImageBitmap;
  try {
    imagen = await createImageBitmap(archivo);
  } catch {
    throw new Error(`${archivo.name}: este navegador no puede abrir ese formato. Usa JPG o PNG.`);
  }
  const escala = Math.min(1, LADO_MAX / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", 0.86));
  if (!blob) throw new Error(`${archivo.name}: no se pudo preparar la foto.`);
  return new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}

/**
 * The product's photos. Uploads go straight from the browser to the public `catalogo` bucket with
 * the admin's session (the bucket only accepts the admin); the list of URLs is sent with the form.
 * The first photo is the cover on cards and the product page.
 */
export function EditorFotos({ inicial, carpeta }: { inicial: string[]; carpeta: string }) {
  const [fotos, setFotos] = useState(inicial);
  const [subiendo, setSubiendo] = useState(0);
  const entrada = useRef<HTMLInputElement>(null);

  const subir = async (archivos: FileList | null) => {
    if (!archivos?.length) return;
    const supabase = createClient();
    const lista = [...archivos];
    setSubiendo((n) => n + lista.length);
    for (const archivo of lista) {
      try {
        if (!archivo.type.startsWith("image/")) throw new Error(`${archivo.name}: no es una foto.`);
        if (archivo.size > MAX_MB * 1024 * 1024) throw new Error(`${archivo.name}: pesa más de ${MAX_MB} MB.`);
        const foto = await prepararFoto(archivo);
        const ruta = `${aSlug(carpeta) || "producto"}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error } = await supabase.storage.from(BUCKET_CATALOGO).upload(ruta, foto, {
          cacheControl: "31536000",
          contentType: "image/jpeg",
        });
        if (error) throw new Error(`${archivo.name}: ${error.message}`);
        const { data } = supabase.storage.from(BUCKET_CATALOGO).getPublicUrl(ruta);
        setFotos((f) => [...f, data.publicUrl]);
      } catch (e) {
        toast(e instanceof Error ? e.message : "No se pudo subir la foto.");
      } finally {
        setSubiendo((n) => n - 1);
      }
    }
    if (entrada.current) entrada.current.value = "";
  };

  const mover = (i: number, a: number) =>
    setFotos((f) => {
      const n = [...f];
      [n[i], n[a]] = [n[a], n[i]];
      return n;
    });

  return (
    <div>
      <input type="hidden" name="fotos" value={JSON.stringify(fotos)} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {fotos.map((f, i) => (
          <div key={f} className="group relative aspect-square overflow-hidden rounded-lg bg-lino">
            <Image src={f} alt="" fill sizes="200px" className="object-contain p-[10%] mix-blend-darken brightness-[1.04]" />
            {i === 0 && (
              <span className="absolute top-2 left-2 rounded-full bg-tinta px-2.5 py-1 text-[11px] text-porcelana">Portada</span>
            )}
            <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1">
              <div className="flex gap-1">
                {i > 0 && (
                  <BotonFoto onClick={() => mover(i, i - 1)} etiqueta="Mover antes">‹</BotonFoto>
                )}
                {i < fotos.length - 1 && (
                  <BotonFoto onClick={() => mover(i, i + 1)} etiqueta="Mover después">›</BotonFoto>
                )}
              </div>
              <BotonFoto onClick={() => setFotos((x) => x.filter((u) => u !== f))} etiqueta="Quitar foto">
                ✕
              </BotonFoto>
            </div>
          </div>
        ))}
        {Array.from({ length: subiendo }, (_, i) => (
          <div key={`s${i}`} className="grid aspect-square animate-pulse place-items-center rounded-lg bg-lino text-caption text-tinta-3">
            Subiendo…
          </div>
        ))}
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          className="grid aspect-square place-items-center rounded-lg bg-blanco text-center text-caption text-tinta-2 shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] transition-colors duration-(--duracion-rapida) hover:bg-neutro-hover"
        >
          <span>
            <span className="block text-title text-tinta">+</span>
            Subir fotos
          </span>
        </button>
      </div>
      <input
        ref={entrada}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => subir(e.target.files)}
      />
      <p className="mt-2 text-caption text-tinta-3">
        La primera es la portada. Fondo claro y misma luz en todas. Se achican solas al subirlas. Los cambios se guardan
        al tocar Guardar.
      </p>
    </div>
  );
}

function BotonFoto({ onClick, etiqueta, children }: { onClick: () => void; etiqueta: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={etiqueta}
      title={etiqueta}
      className="grid size-8 place-items-center rounded-full bg-porcelana/90 text-body text-tinta shadow-[0_1px_3px_rgb(27_22_18/0.15)] backdrop-blur transition-colors hover:bg-blanco"
    >
      {children}
    </button>
  );
}
