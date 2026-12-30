import { cartApiRequest } from "@/lib/cart-api";

export async function PUT(request: Request, { params }: RouteContext<"/api/cart/items/[itemId]">) {
  const { itemId } = await params;
  if (!/^\d+$/.test(itemId) || Number(itemId) <= 0) {
    return Response.json({ message: "A valid cart item is required." }, { status: 400 });
  }
  const body = await request.json().catch(() => null) as { quantity?: number } | null;
  if (!Number.isInteger(body?.quantity) || Number(body?.quantity) <= 0) {
    return Response.json({ message: "Quantity must be a positive whole number." }, { status: 400 });
  }
  return cartApiRequest(`/api/me/cart/items/${itemId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity: body!.quantity }),
  });
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/cart/items/[itemId]">) {
  const { itemId } = await params;
  if (!/^\d+$/.test(itemId) || Number(itemId) <= 0) {
    return Response.json({ message: "A valid cart item is required." }, { status: 400 });
  }
  return cartApiRequest(`/api/me/cart/items/${itemId}`, { method: "DELETE" });
}
