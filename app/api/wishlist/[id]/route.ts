import { wishlistApiRequest } from "@/lib/wishlist-api";

export async function DELETE(_request: Request, { params }: RouteContext<"/api/wishlist/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || Number(id) <= 0) {
    return Response.json({ message: "A valid wishlist item is required." }, { status: 400 });
  }
  return wishlistApiRequest(`/api/me/wishlist/${id}`, { method: "DELETE" });
}
