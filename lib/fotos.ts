"use client";

import { createClient } from "@/lib/supabase/client";
import { validateImageFile } from "@/lib/utils";

export interface FotoSubida {
  storagePath: string;
  publicUrl: string;
  position: number;
}

/*
 * The one place customer photos are uploaded. Today it writes to the public `relicario-uploads`
 * bucket like the old customizers did; making that bucket private (and serving signed URLs to the
 * admin) is a change here only.
 */
export async function subirFoto(file: File, position: number): Promise<FotoSubida> {
  const v = validateImageFile(file);
  if (!v.valid) throw new Error(v.error);

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const storagePath = `tmp/${crypto.randomUUID()}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage
    .from("relicario-uploads")
    .upload(storagePath, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error("No pudimos subir la foto. Intenta de nuevo.");

  const { data } = supabase.storage.from("relicario-uploads").getPublicUrl(storagePath);
  return { storagePath, publicUrl: data.publicUrl, position };
}
