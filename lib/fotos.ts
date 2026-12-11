"use client";

import { createClient } from "@/lib/supabase/client";
import { validateImageFile } from "@/lib/utils";

export interface FotoSubida {
  storagePath: string;
  position: number;
}

/*
 * The one place customer photos are uploaded. The `relicario-uploads` bucket is private: anyone may
 * upload, nobody may read or list. The customer sees their photo from a local object URL; the admin
 * reads it through a short-lived signed URL made on the server (lib/fotos-servidor.ts).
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

  return { storagePath, position };
}
