-- Fotos de clientes privadas.
-- Correr en Supabase → SQL Editor el mismo día que salga a producción la rama `rediseno`
-- (el sitio viejo usa las URLs públicas para la vista previa del personalizador).
--
-- Después de esto: cualquiera puede SUBIR a relicario-uploads/tmp/, nadie puede leer ni listar
-- con la llave pública. El admin ve las fotos con enlaces firmados (lib/fotos-servidor.ts).

begin;

-- 1. Buckets privados: sus URLs públicas dejan de funcionar.
update storage.buckets set public = false where id in ('relicario-uploads', 'keychains-uploads');

-- 2. Quitar toda política que deje leer, listar, cambiar o borrar esos buckets.
do $$
declare r record;
begin
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') || coalesce(with_check, '')) ~ '(relicario|keychains)-uploads'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

-- 3. Única política: subir fotos nuevas, solo imágenes, solo en tmp/.
create policy "clientes suben fotos"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'relicario-uploads'
    and (storage.foldername(name))[1] = 'tmp'
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'gif', 'webp')
  );

commit;

-- Comprobar: debe quedar solo "clientes suben fotos" para estos buckets.
select policyname, cmd, roles from pg_policies
where schemaname = 'storage' and tablename = 'objects'
  and (coalesce(qual, '') || coalesce(with_check, '')) ~ '(relicario|keychains)-uploads';
