import { redirect } from "next/navigation";

/* The back office is the catalog now. */
export default function Admin() {
  redirect("/admin/catalogo");
}
