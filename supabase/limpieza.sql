-- Limpieza tras dejar de vender en línea, y conteo de clics a WhatsApp.
-- Correr en Supabase → SQL Editor después de publicar la rama `limpieza`.

begin;

-- 1. Clics a WhatsApp: quién escribió y desde qué producto. Cualquiera registra, solo el admin lee.
create table if not exists public.catalogo_clics (
  id bigint generated always as identity primary key,
  producto text references public.catalogo_productos (slug) on delete cascade on update cascade,
  origen text not null check (origen in ('inicio', 'producto')),
  creado timestamptz not null default now()
);
create index if not exists catalogo_clics_creado on public.catalogo_clics (creado);

alter table public.catalogo_clics enable row level security;
revoke all on public.catalogo_clics from anon, authenticated;
grant insert (producto, origen) on public.catalogo_clics to anon, authenticated;
grant select on public.catalogo_clics to authenticated;

create policy "cualquiera registra un clic" on public.catalogo_clics
  for insert to anon, authenticated with check (true);
create policy "admin lee los clics" on public.catalogo_clics
  for select to authenticated using (public.es_admin_catalogo());

-- 2. Tablas de la tienda vieja (carrito, pedidos, pagos): fuera de la API pública.
--    Se mueven a un esquema que la API no expone; nada se borra.
create schema if not exists legado;
revoke all on schema legado from anon, authenticated;

alter table if exists public.cart_items        set schema legado;
alter table if exists public.cart              set schema legado;
alter table if exists public.order_item_photos set schema legado;
alter table if exists public.order_items       set schema legado;
alter table if exists public.payments          set schema legado;
alter table if exists public.orders            set schema legado;
alter table if exists public.customers         set schema legado;
alter table if exists public.product_addons    set schema legado;
alter table if exists public.product_variants  set schema legado;
alter table if exists public.products          set schema legado;
alter table if exists public.categories        set schema legado;

-- 3. Nadie más puede subir archivos sin sesión.
drop policy if exists "clientes suben fotos" on storage.objects;
drop policy if exists "Allow public insert on designs_keychain" on storage.objects;

commit;

-- Para deshacer el paso 2: alter table legado.<tabla> set schema public;
