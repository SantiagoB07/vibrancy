import { redirect } from "next/navigation";

/*
 * The payment method is now chosen on the checkout page itself. This route used to read
 * Mercado Pago's URL from the address bar and redirect to it (an open redirect); it now only sends
 * old links back to checkout.
 */
export default function MetodoDePago() {
  redirect("/cart");
}
