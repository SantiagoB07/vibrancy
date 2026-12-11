# AGENTS.md

Guide for coding agents working in this repo. Humans: see `README.md`.

## What this is

The store for **Vibrancy Accesorios** (https://www.vibrancyaccesorios.com): personalized jewelry,
keychains and gifts made in Colombia. **The site is a catalog only.** There is no cart or online
payment: every product links to WhatsApp (+57 316 048 9911) with the product and price already in
the message. The UI and all customer-facing copy are in **Spanish (Colombia)**; code comments are in
English.

Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Supabase
(Postgres, Auth, Storage), deployed on Vercel from `master`.

## Commands

```bash
npm install
# create .env.local with the variables below (values are in Vercel)
npm run dev                  # http://localhost:3000
npm run check                # typecheck + lint: run before every commit
npm run build
```

Environment variables (`.env.local`; never commit it):

| Variable | Use |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://gjkmnrzeezoccbyqqeho.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY` | Public Supabase key (catalog reads, admin session) |

There are no automated tests. Verify UI changes in a browser at phone (390 px) and desktop widths.

## Map

| Where | What |
| --- | --- |
| `lib/catalogo.ts` | Catalog types and reads from Supabase (`cargarCatalogo`), price format, delivery terms |
| `lib/sitio.ts` | Canonical URL, WhatsApp order message, and every machine-readable view (llms.txt, catalogo.json, schema.org JSON-LD) |
| `lib/constants.ts` | Phone, email, social links, `enlaceWhatsApp()` |
| `app/page.tsx`, `app/coleccion/`, `app/producto/[slug]/` | Store pages: home, collection, section, product |
| `app/llms.txt/`, `app/catalogo.json/`, `app/sitemap.ts`, `app/robots.ts` | Views for agents and crawlers |
| `app/admin/catalogo/` | Catalog admin: products, prices, photos, sections (server actions in `acciones.ts`) |
| `lib/admin.ts` | `ADMIN_EMAILS` and `esAdmin()` |
| `lib/og.tsx`, `app/**/opengraph-image.tsx` | Share images (1200×630) for home, sections and products |
| `next.config.ts` | Redirects from the old store's URLs (`/products`, `/cart`, `/checkout/*`, `/mi-pedido/*`…) |
| `components/sistema/` | Design-system primitives: buttons, motion, catalog cards and photo stage, `EnlaceWhatsApp` |
| `components/layout/` | Store header and footer |
| `design/tokens.css`, `DESIGN.md` | Design tokens and the rules for using them. Read `DESIGN.md` before UI work |
| `supabase/*.sql` | SQL already applied to production, kept as the record of the schema and policies |

## Data

- The catalog lives in Supabase tables `catalogo_secciones` and `catalogo_productos`; photos in the
  public bucket `catalogo`. Schema, RLS and seed: `supabase/catalogo.sql`. It is edited from
  `/admin/catalogo`, not in code.
- Every WhatsApp button is `EnlaceWhatsApp` (`components/sistema/whatsapp.tsx`): it logs the click
  to `catalogo_clics` (anyone inserts, only admins read) and the admin shows the last 30 days.
- The old online store's tables (orders, cart, payments…) live in the unexposed `legado` schema
  (`supabase/limpieza.sql`). Do not bring them back.
- Only emails in `ADMIN_EMAILS` (`lib/admin.ts`) can open `/admin`. Supabase enforces the same list
  in `public.es_admin_catalogo()`; change both together.
- Store pages are ISR (`revalidate = 60`); admin saves call `revalidatePath` so changes show at once.
- **There is one Supabase project and it is production.** Local dev reads and writes live data.
  Never run destructive SQL, delete storage objects or change auth users without the owner's OK.

## Rules

- **Never publish internal sales data**: seller commissions and internal conditions (delivery
  promises to the sales team, etc.) must not appear in code, the database or any page.
- **No third-party brand names** in product names or copy (e.g. "Bolígrafo premium", not a brand).
- New products and sections are data (admin or SQL), never new components.
- Keep the machine-readable views in sync: anything a customer can read on a page should also be in
  `lib/sitio.ts` outputs. Validate JSON-LD with https://validator.schema.org after changing it.
- Keep copy minimal: names, prices and one action. No taglines, intros or explanatory paragraphs on
  store pages; longer explanations go only in `llms.txt`.
- Follow `DESIGN.md`: one granate (primary) action per view, General Sans only, motion from the five
  primitives in `components/sistema/movimiento.tsx`.
- Don't add `NEXT_PUBLIC_` to secrets. Don't commit `.env*` files.
- Commit messages in Spanish, imperative, short subject line.
