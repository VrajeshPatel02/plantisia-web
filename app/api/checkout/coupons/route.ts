import { checkoutApiRequest } from "@/lib/checkout-api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { code?: string; orderSubtotal?: number } | null;
  if (!body?.code?.trim() || !Number.isFinite(body.orderSubtotal) || Number(body.orderSubtotal) < 0) {
    return Response.json({ message: "Enter a coupon code to check it." }, { status: 400 });
  }
  return checkoutApiRequest("/api/coupons/validate", {
    method: "POST",
    body: JSON.stringify({ code: body.code.trim().toUpperCase(), orderSubtotal: body.orderSubtotal }),
  });
}
