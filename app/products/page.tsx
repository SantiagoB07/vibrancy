import { permanentRedirect } from "next/navigation";

/* The catalog moved to /coleccion; old links and shared URLs keep working. */
export default function Products() {
  permanentRedirect("/coleccion");
}
