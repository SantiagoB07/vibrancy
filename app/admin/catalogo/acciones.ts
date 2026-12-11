"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { esAdmin } from "@/lib/estados";
import { aSlug, BUCKET_CATALOGO, type Adicional } from "@/lib/catalogo";

/*
 * Every change to the catalog goes through here. Each action checks the admin session, writes with
 * that session (so Supabase's RLS checks it again, see supabase/catalogo.sql) and refreshes the
 * store so the change shows right away.
 */

export type Resultado = { ok: boolean; mensaje: string } | null;

async function sesionAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !esAdmin(user.email)) throw new Error("No autorizado");
  return supabase;
}

function refrescarTienda() {
  // Store pages are cached (ISR); this makes the next visit read the new catalog.
  revalidatePath("/", "layout");
  // The machine-readable views too (they also refresh on their own every minute).
  for (const ruta of ["/llms.txt", "/catalogo.json", "/sitemap.xml"]) revalidatePath(ruta);
}

const texto = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const lineas = (f: FormData, k: string) =>
  texto(f, k)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
const entero = (f: FormData, k: string) =>
  Math.round(Number(texto(f, k).replace(/[^\d]/g, "")) || 0);

/** Paths inside the catalog bucket for public URLs that point at it. */
function rutasDelBucket(urls: string[]) {
  const marca = `/storage/v1/object/public/${BUCKET_CATALOGO}/`;
  return urls.flatMap((u) =>
    u.includes(marca) ? [decodeURIComponent(u.split(marca)[1])] : [],
  );
}

function leerProducto(f: FormData) {
  const fotos = JSON.parse(texto(f, "fotos") || "[]") as string[];
  return {
    nombre: texto(f, "nombre"),
    seccion: texto(f, "seccion"),
    precio: entero(f, "precio"),
    detalle: texto(f, "detalle") || null,
    incluye: lineas(f, "incluye"),
    nota: texto(f, "nota") || null,
    fotos: fotos.filter((u) => typeof u === "string" && u.startsWith("http")),
    orden: entero(f, "orden"),
    visible: f.get("visible") === "on",
    actualizado: new Date().toISOString(),
  };
}

export async function guardarProducto(
  _: Resultado,
  f: FormData,
): Promise<Resultado> {
  let creado: number | null = null;
  try {
    const supabase = await sesionAdmin();
    const id = Number(texto(f, "id"));
    const datos = leerProducto(f);
    if (!datos.nombre) return { ok: false, mensaje: "Falta el nombre." };
    if (!datos.precio) return { ok: false, mensaje: "Falta el precio." };

    if (!id) {
      // New product: its address comes from the name and never changes after, so shared links keep working.
      let slug = aSlug(datos.nombre) || "producto";
      const { data: existe } = await supabase
        .from("catalogo_productos")
        .select("slug")
        .eq("slug", slug)
        .maybeSingle();
      if (existe) slug = `${slug}-${Date.now().toString(36)}`;
      const { data, error } = await supabase
        .from("catalogo_productos")
        .insert({ ...datos, slug })
        .select("id")
        .single();
      if (error)
        return { ok: false, mensaje: `No se pudo crear: ${error.message}` };
      creado = data.id;
    }

    if (creado) {
      refrescarTienda();
    } else {
      const { data: antes } = await supabase
        .from("catalogo_productos")
        .select("fotos")
        .eq("id", id)
        .single();
      const { error } = await supabase
        .from("catalogo_productos")
        .update(datos)
        .eq("id", id);
      if (error)
        return { ok: false, mensaje: `No se pudo guardar: ${error.message}` };

      // Photos taken off the product are deleted from storage too.
      const quitadas = rutasDelBucket(
        (antes?.fotos ?? []).filter((u: string) => !datos.fotos.includes(u)),
      );
      if (quitadas.length)
        await supabase.storage.from(BUCKET_CATALOGO).remove(quitadas);

      refrescarTienda();
    }
  } catch (e) {
    return {
      ok: false,
      mensaje: e instanceof Error ? e.message : "No se pudo guardar.",
    };
  }
  // Outside the try: redirect() works by throwing.
  if (creado) redirect(`/admin/catalogo/${creado}?creado=1`);
  return { ok: true, mensaje: "Guardado. Ya se ve en la tienda." };
}

export async function borrarProducto(f: FormData) {
  const supabase = await sesionAdmin();
  const id = Number(texto(f, "id"));
  const { data } = await supabase
    .from("catalogo_productos")
    .select("fotos")
    .eq("id", id)
    .single();
  const { error } = await supabase
    .from("catalogo_productos")
    .delete()
    .eq("id", id);
  if (error) throw new Error(`No se pudo borrar: ${error.message}`);
  const rutas = rutasDelBucket(data?.fotos ?? []);
  if (rutas.length) await supabase.storage.from(BUCKET_CATALOGO).remove(rutas);
  refrescarTienda();
  redirect("/admin/catalogo?borrado=1");
}

export async function cambiarVisible(f: FormData) {
  const supabase = await sesionAdmin();
  await supabase
    .from("catalogo_productos")
    .update({
      visible: f.get("visible") === "1",
      actualizado: new Date().toISOString(),
    })
    .eq("id", Number(texto(f, "id")));
  refrescarTienda();
  revalidatePath("/admin/catalogo");
}

export async function guardarSeccion(
  _: Resultado,
  f: FormData,
): Promise<Resultado> {
  try {
    const supabase = await sesionAdmin();
    const adicionales: Adicional[] = lineas(f, "adicionales").flatMap((l) => {
      // One per line: "Fotograbado adicional: 15000".
      const i = l.lastIndexOf(":");
      if (i < 0) return [];
      const nombre = l.slice(0, i).trim();
      const precio = Math.round(
        Number(l.slice(i + 1).replace(/[^\d]/g, "")) || 0,
      );
      return nombre && precio ? [{ nombre, precio }] : [];
    });
    const { error } = await supabase
      .from("catalogo_secciones")
      .update({
        nombre: texto(f, "nombre"),
        titulo: texto(f, "titulo"),
        frase: texto(f, "frase"),
        orden: entero(f, "orden"),
        adicionales,
      })
      .eq("slug", texto(f, "slug"));
    if (error)
      return { ok: false, mensaje: `No se pudo guardar: ${error.message}` };
    refrescarTienda();
    return { ok: true, mensaje: "Guardado. Ya se ve en la tienda." };
  } catch (e) {
    return {
      ok: false,
      mensaje: e instanceof Error ? e.message : "No se pudo guardar.",
    };
  }
}
