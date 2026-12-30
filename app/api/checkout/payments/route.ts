import { checkoutApiRequest } from "@/lib/checkout-api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { orderId?: number } | null;
  const orderId = Number(body?.orderId);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return Response.json({ message: "A valid order is required to start payment." }, { status: 400 });
  }
  return checkoutApiRequest("/api/payments/orders", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
}
