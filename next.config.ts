import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages from when the store sold online. Shared and bookmarked links land somewhere useful.
  async redirects() {
    return [
      { source: "/products", destination: "/coleccion", permanent: true },
      { source: "/personalizar-llavero", destination: "/coleccion/llaveros", permanent: true },
      { source: "/cart", destination: "/coleccion", permanent: true },
      { source: "/checkout/:ruta*", destination: "/coleccion", permanent: true },
      { source: "/mi-pedido/:ruta*", destination: "/", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'gjkmnrzeezoccbyqqeho.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;
