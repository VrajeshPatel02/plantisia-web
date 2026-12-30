import { checkoutApiRequest } from "@/lib/checkout-api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { shippingAddressId?: number; couponCode?: string | null } | null;
  const shippingAddressId = Number(body?.shippingAddressId);
  if (!Number.isInteger(shippingAddressId) || shippingAddressId <= 0) {
    return Response.json({ message: "Choose a delivery address before continuing." }, { status: 400 });
  }
  const query = new URLSearchParams({ shippingAddressId: String(shippingAddressId) });
  if (body?.couponCode?.trim()) query.set("couponCode", body.couponCode.trim().toUpperCase());
  return checkoutApiRequest(`/api/orders/checkout?${query.toString()}`, { method: "POST" });
}
