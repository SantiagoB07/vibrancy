"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { BolsaProvider } from "@/components/sistema/bolsa";

export function AppLayout({ children }: { children: ReactNode }) {
  // The back office has its own frame; the store's header, footer and bag stay out of it.
  if (usePathname().startsWith("/admin")) return <>{children}</>;
  return (
    <BolsaProvider>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </BolsaProvider>
  );
}
