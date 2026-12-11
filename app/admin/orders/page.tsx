import { redirect } from "next/navigation";

/* The orders list is now the admin inbox at /admin. */
export default function Pedidos() {
  redirect("/admin?ver=todos");
}
