import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { armarCatalogo } from "@/lib/catalogo";
import { FormSeccion } from "../../formularios";

export default async function EditarSeccion({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("catalogo_secciones").select("*").eq("slug", slug);
  const seccion = armarCatalogo(data ?? [], [])[0];
  if (!seccion) notFound();

  return (
    <>
      <Link href="/admin/catalogo" className="text-caption text-tinta-3 hover:text-tinta">
        ‹ Catálogo
      </Link>
      <div className="mt-3 mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-headline md:text-display">{seccion.nombre}.</h1>
        <a
          href={`/coleccion/${seccion.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-body text-granate hover:text-granate-hover"
        >
          Ver en la tienda ›
        </a>
      </div>
      <FormSeccion seccion={seccion} />
    </>
  );
}
