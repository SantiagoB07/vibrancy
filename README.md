# Vibrancy Accesorios

Tienda en línea de [Vibrancy Accesorios](https://www.vibrancyaccesorios.com): joyería, llaveros y
regalos personalizados, grabados a mano en Colombia. *Arte hecho con amor.*

La web es un catálogo: cada producto se personaliza y se pide por WhatsApp.

## Para el equipo

- **Cambiar precios, textos o fotos:** entra a `/admin/catalogo` con una cuenta admin. Lo que
  guardes se ve en la tienda de inmediato, sin desplegar. Ahí mismo ves cuántas personas abrieron
  WhatsApp desde cada producto en los últimos 30 días.
- **Agentes de IA y buscadores:** la tienda publica su catálogo en
  [`/llms.txt`](https://www.vibrancyaccesorios.com/llms.txt) y
  [`/catalogo.json`](https://www.vibrancyaccesorios.com/catalogo.json), con datos schema.org en cada
  página y un [`sitemap.xml`](https://www.vibrancyaccesorios.com/sitemap.xml).

## Para desarrollar

```bash
npm install
# crea .env.local con las variables de AGENTS.md (están en Vercel)
npm run dev                  # http://localhost:3000
npm run check                # tipos + lint, antes de cada commit
```

Next.js 16, React 19, Tailwind CSS 4 y Supabase, desplegado en Vercel desde `master`.

- `AGENTS.md`: mapa del código, datos y reglas (para personas y agentes).
- `DESIGN.md`: cómo se ve y se mueve la tienda.
- `supabase/`: el SQL aplicado en producción.
