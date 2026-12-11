import { permanentRedirect } from "next/navigation";

/* The keychain now uses the shared customizer at /producto/3; old links keep working. */
export default function PersonalizarLlavero() {
  permanentRedirect("/producto/3");
}
