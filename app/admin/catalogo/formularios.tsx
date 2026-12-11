"use client";

import { useActionState } from "react";
import type { Producto, Seccion } from "@/lib/catalogo";
import { Boton } from "@/components/sistema/boton";
import { guardarProducto, guardarSeccion } from "./acciones";
import { Area, Campo, EditorFotos, Entrada, estiloCampo } from "./campos";

export function FormProducto({
  producto,
  secciones,
  seccionInicial,
}: {
  producto?: Producto;
  secciones: Pick<Seccion, "slug" | "nombre">[];
  seccionInicial?: string;
}) {
  const [estado, accion, guardando] = useActionState(guardarProducto, null);

  return (
    <form action={accion} className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
      <input type="hidden" name="id" value={producto?.id ?? ""} />

      <div className="space-y-6">
        <Campo etiqueta="Nombre">
          <Entrada name="nombre" defaultValue={producto?.nombre} required placeholder="Dije corazón partido" />
        </Campo>
        <div className="grid grid-cols-2 gap-4">
          <Campo etiqueta="Precio">
            <Entrada
              name="precio"
              inputMode="numeric"
              defaultValue={producto?.precio}
              required
              placeholder="56000"
            />
          </Campo>
          <Campo etiqueta="Sección">
            <select name="seccion" defaultValue={producto?.seccion ?? seccionInicial} className={estiloCampo}>
              {secciones.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </Campo>
        </div>
        <Campo etiqueta="Detalle" ayuda="Una línea bajo el nombre. Opcional.">
          <Entrada name="detalle" defaultValue={producto?.detalle ?? ""} placeholder="Para adulto o bebé." />
        </Campo>
        <Campo etiqueta="Incluye" ayuda="Una cosa por línea. Opcional.">
          <Area name="incluye" defaultValue={producto?.incluye.join("\n")} placeholder={"Cadena\nUn fotograbado"} />
        </Campo>
        <Campo etiqueta="Nota" ayuda="Un adicional propio de este producto. Opcional.">
          <Entrada name="nota" defaultValue={producto?.nota ?? ""} placeholder="Cada accesorio adicional cuesta $ 18.000." />
        </Campo>
        <div className="grid grid-cols-2 gap-4">
          <Campo etiqueta="Orden" ayuda="Menor sale primero.">
            <Entrada name="orden" inputMode="numeric" defaultValue={producto?.orden ?? 99} />
          </Campo>
          <label className="flex items-center gap-3 self-center pt-4 text-body">
            <input
              type="checkbox"
              name="visible"
              defaultChecked={producto?.visible ?? true}
              className="size-5 accent-[var(--granate)]"
            />
            Visible en la tienda
          </label>
        </div>
      </div>

      <div>
        <span className="text-label text-tinta">Fotos</span>
        <div className="mt-2">
          <EditorFotos inicial={producto?.fotos ?? []} carpeta={producto?.slug ?? "nuevo"} />
        </div>
      </div>

      <div className="sticky bottom-0 -mx-5 flex items-center gap-4 border-t border-neutro-borde bg-porcelana/95 px-5 py-4 backdrop-blur md:col-span-2 md:mx-0 md:px-0">
        <Boton type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : producto ? "Guardar cambios" : "Crear producto"}
        </Boton>
        {estado && <span className={estado.ok ? "text-caption text-tinta-2" : "text-caption text-error"}>{estado.mensaje}</span>}
      </div>
    </form>
  );
}

export function FormSeccion({ seccion }: { seccion: Seccion }) {
  const [estado, accion, guardando] = useActionState(guardarSeccion, null);

  return (
    <form action={accion} className="max-w-[560px] space-y-6">
      <input type="hidden" name="slug" value={seccion.slug} />
      <Campo etiqueta="Nombre" ayuda="Corto, para el menú y las tarjetas.">
        <Entrada name="nombre" defaultValue={seccion.nombre} required />
      </Campo>
      <Campo etiqueta="Título" ayuda="El titular de la página de la sección, con punto final.">
        <Entrada name="titulo" defaultValue={seccion.titulo} required />
      </Campo>
      <Campo etiqueta="Frase">
        <Entrada name="frase" defaultValue={seccion.frase} />
      </Campo>
      <Campo etiqueta="Adicionales" ayuda='Uno por línea, con su precio: "Fotograbado adicional: 15000".'>
        <Area
          name="adicionales"
          rows={4}
          defaultValue={seccion.adicionales.map((a) => `${a.nombre}: ${a.precio}`).join("\n")}
        />
      </Campo>
      <Campo etiqueta="Orden" ayuda="Menor sale primero en el inicio y en la colección.">
        <Entrada name="orden" inputMode="numeric" defaultValue={seccion.orden} className="max-w-[120px]" />
      </Campo>
      <div className="flex items-center gap-4">
        <Boton type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar sección"}
        </Boton>
        {estado && <span className={estado.ok ? "text-caption text-tinta-2" : "text-caption text-error"}>{estado.mensaje}</span>}
      </div>
    </form>
  );
}
