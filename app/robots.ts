import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

/* Every crawler and AI agent is welcome in the store; the back office and customers' orders stay out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/auth/", "/mi-pedido/", "/checkout/"],
      },
    ],
    sitemap: `${SITIO}/sitemap.xml`,
    host: SITIO,
  };
}
