import { permanentRedirect } from "next/navigation";

/* The store no longer sells online: pieces are customized and ordered on WhatsApp. */
export default function MetodoDePago() {
  permanentRedirect("/coleccion");
}
