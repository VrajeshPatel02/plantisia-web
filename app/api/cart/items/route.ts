import { cartApiRequest } from "@/lib/cart-api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { productVariantId?: number; quantity?: number } | null;
  if (!Number.isInteger(body?.productVariantId) || Number(body?.productVariantId) <= 0 || !Number.isInteger(body?.quantity) || Number(body?.quantity) <= 0) {
    return Response.json({ message: "Choose a valid product option and quantity." }, { status: 400 });
  }
  return cartApiRequest("/api/me/cart/items", {
    method: "POST",
    body: JSON.stringify({ productVariantId: body!.productVariantId, quantity: body!.quantity }),
  });
}
