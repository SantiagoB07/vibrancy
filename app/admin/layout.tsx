import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { esAdmin } from "@/lib/estados";

/* The back office: same tokens as the store, quieter frame. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login?redirect=/admin");
  if (!esAdmin(user.email)) redirect("/?error=unauthorized");

  return (
    <div className="min-h-screen bg-porcelana">
      <header className="sticky top-0 z-40 border-b border-neutro-borde bg-porcelana/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-[17px] font-medium tracking-[-0.02em]">
              Vibrancy
            </Link>
            <nav className="flex gap-5 text-caption text-tinta-2">
              <Link href="/admin" className="hover:text-tinta">
                Pedidos
              </Link>
              <Link href="/admin/catalogo" className="hover:text-tinta">
                Catálogo
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-6 text-caption text-tinta-2">
            <span className="hidden sm:inline">{user.email}</span>
            <Link href="/" className="transition-colors duration-(--duracion-rapida) hover:text-tinta">
              Ver tienda ›
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] px-5 py-10 md:px-8 md:py-14">{children}</main>
    </div>
  );
}
