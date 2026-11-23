import { NextResponse, type NextRequest } from "next/server";
import { verifyPayment } from "@/lib/paystack";
import { markOrderPaid, markOrderPaymentFailed } from "@/lib/orders";
import { setOrderAccessCookie } from "@/lib/order-access";
import { absoluteUrl } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") ?? url.searchParams.get("trxref");

  if (!reference) {
    return NextResponse.redirect(absoluteUrl("/cart?error=missing_reference"));
  }

  try {
    const verification = await verifyPayment(reference);

    if (!verification.success) {
      await markOrderPaymentFailed(reference, "Verification failed");
      return NextResponse.redirect(absoluteUrl("/checkout?error=payment"));
    }

    const paid = await markOrderPaid(reference, {
      amountMinor: verification.amountMinor,
      currency: verification.currency,
    });
    if (!paid.ok || !paid.order) {
      return NextResponse.redirect(absoluteUrl("/checkout?error=payment"));
    }

    await setOrderAccessCookie({ id: paid.order.id, number: paid.order.number });
    const response = NextResponse.redirect(
      absoluteUrl(`/checkout/success?order=${encodeURIComponent(paid.order.number)}`),
    );
    response.cookies.set("shopwave_cart", "", { path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    console.error("[checkout/callback] verification failed", error);
    return NextResponse.redirect(absoluteUrl("/checkout?error=payment"));
  }
}
