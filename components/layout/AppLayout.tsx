"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header, type EnlaceSeccion } from "./Header";
import { Footer } from "./Footer";

export function AppLayout({ children, secciones }: { children: ReactNode; secciones: EnlaceSeccion[] }) {
  // The back office has its own frame; the store's header and footer stay out of it.
  if (usePathname().startsWith("/admin")) return <>{children}</>;
  return (
    <>
      <Header secciones={secciones} />
      <main className="min-h-screen">{children}</main>
      <Footer secciones={secciones} />
    </>
  );
}
