"use client";

import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { BolsaProvider } from "@/components/sistema/bolsa";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <BolsaProvider>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </BolsaProvider>
  );
}
