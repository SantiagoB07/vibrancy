-- Catálogo editable desde el admin (/admin/catalogo).
-- Correr una vez en Supabase → SQL Editor. Es aditivo: crea tablas, un bucket y políticas nuevas;
-- no toca products, orders ni los buckets existentes. Se puede volver a correr sin duplicar datos.

begin;

-- Quién puede editar: las cuentas admin de la tienda (las mismas que lib/estados.ts › ADMIN_EMAILS).
create or replace function public.es_admin_catalogo()
returns boolean language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in ('vibrancyaccesorios@gmail.com', 'admin@vibrancyaccesorios.com')
$$;

create table if not exists public.catalogo_secciones (
  slug text primary key,
  nombre text not null,
  titulo text not null,
  frase text not null default '',
  adicionales jsonb not null default '[]'::jsonb,
  orden int not null default 0
);

create table if not exists public.catalogo_productos (
  id bigint generated always as identity primary key,
  slug text not null unique,
  seccion text not null references public.catalogo_secciones (slug) on update cascade,
  nombre text not null,
  precio int not null check (precio >= 0),
  detalle text,
  incluye text[] not null default '{}',
  nota text,
  fotos text[] not null default '{}',
  orden int not null default 0,
  visible boolean not null default true,
  actualizado timestamptz not null default now()
);

alter table public.catalogo_secciones enable row level security;
alter table public.catalogo_productos enable row level security;

drop policy if exists "catalogo: leer secciones" on public.catalogo_secciones;
create policy "catalogo: leer secciones" on public.catalogo_secciones for select using (true);
drop policy if exists "catalogo: admin edita secciones" on public.catalogo_secciones;
create policy "catalogo: admin edita secciones" on public.catalogo_secciones for all to authenticated
  using (public.es_admin_catalogo()) with check (public.es_admin_catalogo());

drop policy if exists "catalogo: leer productos visibles" on public.catalogo_productos;
create policy "catalogo: leer productos visibles" on public.catalogo_productos for select
  using (visible or public.es_admin_catalogo());
drop policy if exists "catalogo: admin edita productos" on public.catalogo_productos;
create policy "catalogo: admin edita productos" on public.catalogo_productos for all to authenticated
  using (public.es_admin_catalogo()) with check (public.es_admin_catalogo());

-- Fotos del catálogo: públicas para ver; solo el admin sube, cambia o borra. Máx. 10 MB, solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalogo', 'catalogo', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

drop policy if exists "catalogo: admin sube fotos" on storage.objects;
create policy "catalogo: admin sube fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'catalogo' and public.es_admin_catalogo());
drop policy if exists "catalogo: admin ve fotos" on storage.objects;
create policy "catalogo: admin ve fotos" on storage.objects for select to authenticated
  using (bucket_id = 'catalogo' and public.es_admin_catalogo());
drop policy if exists "catalogo: admin borra fotos" on storage.objects;
create policy "catalogo: admin borra fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'catalogo' and public.es_admin_catalogo());

-- Datos iniciales: la lista de precios vigente desde el 7 de diciembre de 2026.
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('joyeria', 'Dijes y relicarios', 'Dijes y relicarios.', 'En acero, grabados con su nombre, su fecha o su foto.', '[{"nombre":"Fotograbado adicional","precio":15000}]'::jsonb, 1) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('llaveros', 'Llaveros', 'Llaveros personalizados.', 'Una placa militar con los dijes que elijas.', '[{"nombre":"Fotograbado adicional","precio":15000},{"nombre":"Grabado adicional de texto o diseño","precio":5000}]'::jsonb, 2) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('esclavas-y-manillas', 'Esclavas y manillas', 'Esclavas y manillas.', 'Para llevar su nombre en la muñeca.', '[]'::jsonb, 3) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('argollas-y-anillos', 'Argollas y anillos', 'Argollas y anillos.', 'En acero, para prometer y celebrar.', '[]'::jsonb, 4) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('combos-de-accesorios', 'Combos de accesorios', 'Combos de accesorios.', 'Dos, tres o cuatro piezas para regalar juntas.', '[]'::jsonb, 5) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('combos-especiales', 'Combos especiales', 'Combos para regalar.', 'Un regalo completo, listo para entregar.', '[]'::jsonb, 6) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('combos-deportivos', 'Combos deportivos', 'Para el hincha.', 'El reloj de su equipo, solo o con pulsera y llavero.', '[]'::jsonb, 7) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('boligrafos-y-billeteras', 'Bolígrafos y billeteras', 'Bolígrafos y billeteras.', 'Detalles ejecutivos para regalar.', '[]'::jsonb, 8) on conflict (slug) do nothing;
insert into public.catalogo_secciones (slug, nombre, titulo, frase, adicionales, orden) values ('plata', 'Línea en plata', 'Línea en plata.', 'Anillos y relicario en plata, para las fechas que no se repiten.', '[]'::jsonb, 9) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-girasol', 'joyeria', 'Dije girasol', 76000, null, array['Cadena', 'Un fotograbado'], null, array['https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public/girasol-images/girasol-cerrado-gold%20(1).png'], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-sobre', 'joyeria', 'Dije sobre', 66000, null, array['Cadena', 'Un fotograbado'], null, array['https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public/letter-charm-images/sobre-dorado%20(1).jpg'], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-libro', 'joyeria', 'Dije libro', 96000, null, array['Cadena', 'Un fotograbado'], null, '{}'::text[], 3) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-corazon-partido', 'joyeria', 'Dije corazón partido', 70000, null, '{}'::text[], null, '{}'::text[], 4) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('relicario', 'joyeria', 'Relicario', 58000, null, '{}'::text[], null, array['https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public/relicarios-images/relicario-gold.png', 'https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public/relicarios-images/relicario-circle-gold.png'], 5) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-corazon', 'joyeria', 'Dije corazón', 56000, null, array['Cadena'], null, '{}'::text[], 6) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-circular', 'joyeria', 'Dije circular', 56000, null, array['Cadena'], null, '{}'::text[], 7) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-ovalado', 'joyeria', 'Dije ovalado', 56000, null, array['Cadena'], null, '{}'::text[], 8) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-pareja', 'joyeria', 'Dije pareja', 56000, 'Con alas o sin alas.', array['Cadena'], null, '{}'::text[], 9) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-madre-e-hijo', 'joyeria', 'Dije madre e hijo', 56000, null, array['Cadena'], null, '{}'::text[], 10) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-birrete-a-color', 'joyeria', 'Dije birrete a color', 56000, null, array['Cadena'], null, '{}'::text[], 11) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-birrete-personalizado', 'joyeria', 'Dije birrete personalizado', 56000, null, array['Cadena'], null, '{}'::text[], 12) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-balon', 'joyeria', 'Dije balón', 56000, null, array['Cadena'], null, '{}'::text[], 13) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-placa-militar-grande', 'joyeria', 'Dije placa militar grande', 56000, null, array['Cadena'], null, '{}'::text[], 14) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('dije-placa-militar-pequena', 'joyeria', 'Dije placa militar pequeña', 56000, null, array['Cadena'], null, '{}'::text[], 15) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('llavero-placa-militar-1-dije', 'llaveros', 'Placa militar + 1 dije', 57000, null, '{}'::text[], null, array['https://gjkmnrzeezoccbyqqeho.supabase.co/storage/v1/object/public/keychains-images/base/placa-grande-silver.png'], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('llavero-placa-militar-2-dijes', 'llaveros', 'Placa militar + 2 dijes', 67000, null, '{}'::text[], null, '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('llavero-placa-militar-3-dijes', 'llaveros', 'Placa militar + 3 dijes', 77000, null, '{}'::text[], null, '{}'::text[], 3) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('llavero-placa-militar-4-dijes', 'llaveros', 'Placa militar + 4 dijes', 87000, null, '{}'::text[], null, '{}'::text[], 4) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('esclava-individual', 'esclavas-y-manillas', 'Esclava individual', 47000, 'Para adulto o bebé.', '{}'::text[], null, '{}'::text[], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('duo-de-esclavas', 'esclavas-y-manillas', 'Dúo de esclavas', 77000, null, '{}'::text[], null, '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('esclava-infinito', 'esclavas-y-manillas', 'Esclava infinito', 50000, null, '{}'::text[], null, '{}'::text[], 3) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('duo-de-esclavas-infinito', 'esclavas-y-manillas', 'Dúo de esclavas infinito', 80000, null, '{}'::text[], null, '{}'::text[], 4) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('esclava-fotograbado-miradas', 'esclavas-y-manillas', 'Esclava con fotograbado de miradas', 65000, null, '{}'::text[], null, '{}'::text[], 5) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('manilla-de-identificacion', 'esclavas-y-manillas', 'Manilla de identificación', 55000, null, '{}'::text[], null, '{}'::text[], 6) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('manilla-imantada', 'esclavas-y-manillas', 'Manilla imantada', 70000, null, '{}'::text[], null, '{}'::text[], 7) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('argolla-individual', 'argollas-y-anillos', 'Argolla individual', 47000, null, '{}'::text[], null, '{}'::text[], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('duo-de-argollas', 'argollas-y-anillos', 'Dúo de argollas', 77000, null, '{}'::text[], null, '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('duo-de-argollas-de-promesa', 'argollas-y-anillos', 'Dúo de argollas de promesa', 85000, null, '{}'::text[], null, '{}'::text[], 3) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('anillo-de-charms', 'argollas-y-anillos', 'Anillo de charms', 47000, null, '{}'::text[], null, '{}'::text[], 4) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('duo-de-accesorios', 'combos-de-accesorios', 'Dúo de accesorios', 77000, 'Para adulto o bebé.', '{}'::text[], null, '{}'::text[], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('trio-de-accesorios', 'combos-de-accesorios', 'Trío de accesorios', 120000, null, '{}'::text[], null, '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('cuarteto-de-accesorios', 'combos-de-accesorios', 'Cuarteto de accesorios', 135000, null, '{}'::text[], null, '{}'::text[], 3) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('combo-de-grado', 'combos-especiales', 'Combo de Grado', 110000, null, array['Peluche de oso a elección, de 25 a 30 cm', 'Un accesorio en acero personalizado', 'Una tarjeta personalizada'], 'Cada accesorio adicional cuesta $ 18.000.', '{}'::text[], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('combo-ejecutivo-de-lujo', 'combos-especiales', 'Combo Ejecutivo de Lujo', 130000, null, array['Agenda', 'Bolígrafo', 'Termo'], 'Agrega un llavero personalizado por $ 15.000.', '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('reloj-de-equipo', 'combos-deportivos', 'Reloj de equipo', 55000, null, '{}'::text[], null, '{}'::text[], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('reloj-de-equipo-y-llavero', 'combos-deportivos', 'Reloj de equipo + llavero', 70000, null, '{}'::text[], null, '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('reloj-de-equipo-y-pulsera', 'combos-deportivos', 'Reloj de equipo + pulsera', 75000, null, '{}'::text[], null, '{}'::text[], 3) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('reloj-de-equipo-pulsera-y-llavero', 'combos-deportivos', 'Reloj de equipo + pulsera + llavero', 90000, null, '{}'::text[], null, '{}'::text[], 4) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('boligrafo-clasico', 'boligrafos-y-billeteras', 'Bolígrafo clásico', 58000, null, array['Mina de repuesto', 'Caja'], null, '{}'::text[], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('boligrafo-premium', 'boligrafos-y-billeteras', 'Bolígrafo premium', 68000, null, array['Mina de repuesto', 'Caja'], null, '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('billetera-en-cuero', 'boligrafos-y-billeteras', 'Billetera en cuero', 76000, null, '{}'::text[], null, '{}'::text[], 3) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('anillo-de-grado-en-plata', 'plata', 'Anillo de grado', 185000, null, '{}'::text[], null, '{}'::text[], 1) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('anillo-de-quinceanera-en-plata', 'plata', 'Anillo de quinceañera', 185000, null, '{}'::text[], null, '{}'::text[], 2) on conflict (slug) do nothing;
insert into public.catalogo_productos (slug, seccion, nombre, precio, detalle, incluye, nota, fotos, orden) values ('relicario-en-plata', 'plata', 'Relicario en plata', 230000, null, '{}'::text[], null, '{}'::text[], 3) on conflict (slug) do nothing;

commit;

-- Comprobar
select (select count(*) from public.catalogo_secciones) as secciones, (select count(*) from public.catalogo_productos) as productos,
  (select public from storage.buckets where id = 'catalogo') as bucket_publico;
