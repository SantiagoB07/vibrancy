import { createClient } from "@supabase/supabase-js";

/*
 * Customer photos live in private buckets. Only the server, with the service role, can read them,
 * and it hands the admin a signed URL that expires. New uploads go to `relicario-uploads/tmp/...`;
 * keychain photos from the old site went to `keychains-uploads/llaveros/...`.
 */
const UNA_HORA = 60 * 60;

const bucketDe = (ruta: string) => (ruta.startsWith("llaveros/") ? "keychains-uploads" : "relicario-uploads");

export async function enlacesFirmados(rutas: string[]): Promise<Map<string, string>> {
  const enlaces = new Map<string, string>();
  if (!rutas.length) return enlaces;
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  const porBucket = new Map<string, string[]>();
  for (const r of rutas) porBucket.set(bucketDe(r), [...(porBucket.get(bucketDe(r)) ?? []), r]);
  await Promise.all(
    [...porBucket].map(async ([bucket, lista]) => {
      const { data, error } = await admin.storage.from(bucket).createSignedUrls(lista, UNA_HORA);
      if (error) console.error(`No se pudieron firmar fotos de ${bucket}:`, error.message);
      for (const d of data ?? []) if (d.path && d.signedUrl) enlaces.set(d.path, d.signedUrl);
    }),
  );
  return enlaces;
}
